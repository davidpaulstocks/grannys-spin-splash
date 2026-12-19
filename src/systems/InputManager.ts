/**
 * Unified pointer/keyboard input — aim, fire, move, pause (CLAUDE.md §6).
 * Captures arrow keys + space so held keys never scroll the page
 * (CLAUDE.md §3 rule 10, story 1.7). Emits 'first-input' exactly once, the
 * moment the player does anything at all — GameScene wires that straight
 * to PokiSDK.gameplayStart() (§3 SDK integration, never on scene load).
 *
 * Granny does not walk (2026-09-12): aim is the only input. Nothing in the
 * game could ever *require* repositioning — visitors are shooed by aiming at them,
 * nothing needs Granny in a particular place — and the
 * two-thumb grip walking forced was the direct cause of two of the three
 * critical input bugs the spec audit found. Arrow keys are still captured so
 * they can't scroll the page (§3 rule 10), they just don't drive anything.
 *
 * There is no two-finger pause gesture (removed 2026-09-12, direct user
 * feedback: "if two fingers touch the screen on touch, it pauses the game.
 * very annoying! There should be a pause button instead"). CLAUDE.md §6.3
 * specced it, but an invisible gesture that hijacks an ordinary second touch
 * is hostile on a device a child holds in two hands — and it was the direct
 * cause of the worst bug in the game (one accidental two-finger contact
 * permanently soft-locked the run; see resetPointerState). Touch devices get
 * a visible pause button instead (`ui/PauseButton.ts`); desktop keeps ESC.
 */

import Phaser from 'phaser';

import { usesTouchControls } from '../ui/touchControls';
import { EventEmitter } from '../utils/EventEmitter';
import { isTapPress } from '../utils/tapPress';
import { watchAwayPause } from './awayPause';
import { MouseOutsideWatch } from './MouseOutsideWatch';
import { notePauseCause } from './pauseCause';

interface TrackedKeys {
  readonly left: Phaser.Input.Keyboard.Key;
  readonly right: Phaser.Input.Keyboard.Key;
  readonly a: Phaser.Input.Keyboard.Key;
  readonly d: Phaser.Input.Keyboard.Key;
  readonly space: Phaser.Input.Keyboard.Key;
  readonly esc: Phaser.Input.Keyboard.Key;
  /** Unused by gameplay — captured only so an accidental press can't scroll the page (CLAUDE.md §3 rule 10). */
  readonly up: Phaser.Input.Keyboard.Key;
  readonly down: Phaser.Input.Keyboard.Key;
}

/** While Space is held, a blast this often (ms), as if it were tapped over and over. */
const SPACE_REPEAT_MS = 130;

export class InputManager extends EventEmitter {
  private readonly _scene: Phaser.Scene;
  private readonly _keys: TrackedKeys;
  private _stopAway: () => void = () => undefined;
  private readonly _mouseOutside: MouseOutsideWatch;

  private _pointerX = 0;
  private _pointerY = 0;
  /** False until a pointer or finger has moved or touched down — until then the aim is the scene's default. */
  private _hasAimed = false;
  /** Where the on-screen aim dial points while a finger is on it; replaces the pointer. */
  private _override: { x: number; y: number } | null = null;
  /** Whether the latest aim input was a finger — decides if the mouse reach assist applies. */
  private _lastWasTouch: boolean;
  private _hasFiredFirstInput = false;
  /** True while an on-screen stick steers the aim: a finger on the wall then blasts but does not move it. */
  touchSteers = false;
  /** A finger on the wall aims this many px above itself (the Concert's phone fallback), so the finger never hides the target. */
  touchLift = 0;
  /** Another trigger held down (the on-screen FIRE button), counted by `isFireHeld`. */
  extraHeld: (() => boolean) | null = null;
  /** Where a thumb plants the floating stick: a touch there is the stick's, never a blast or an aim. */
  stickRegion: ((x: number, y: number) => boolean) | null = null;
  /**
   * Pointer ids held down on an on-screen control (the pause button). The
   * scene-wide listeners below treat EVERY touch as aim/fire input regardless
   * of what it landed on, so without this, tapping a button also fired the
   * water cannon and counted toward the two-finger PAUSE gesture. A pointer
   * id in this set is excluded from both.
   */
  private readonly _excludedPointerIds = new Set<number>();
  /** Where and when each pointer went down, to tell a tap (quick, in place) from the press that begins a drag. */
  private readonly _downs = new Map<number, { x: number; y: number; at: number }>();

  constructor(scene: Phaser.Scene) {
    super();
    this._scene = scene;
    this._lastWasTouch = usesTouchControls(scene.game);
    this._mouseOutside = new MouseOutsideWatch(
      scene.input.manager.events,
      () => this._lastWasTouch,
    );

    const kb = scene.input.keyboard;
    if (!kb) throw new Error('InputManager requires a scene with keyboard input enabled');

    const Keys = Phaser.Input.Keyboard.KeyCodes;
    // All 4 arrows + space, not just the 2 this game actually binds — the
    // page-scroll-prevention rule covers arrow keys generally, and an
    // unbound UP/DOWN press would otherwise scroll straight past Phaser.
    kb.addCapture([Keys.LEFT, Keys.RIGHT, Keys.UP, Keys.DOWN, Keys.SPACE]);

    this._keys = {
      left: kb.addKey(Keys.LEFT),
      right: kb.addKey(Keys.RIGHT),
      a: kb.addKey(Keys.A),
      d: kb.addKey(Keys.D),
      space: kb.addKey(Keys.SPACE),
      esc: kb.addKey(Keys.ESC),
      up: kb.addKey(Keys.UP),
      down: kb.addKey(Keys.DOWN),
    };

    // Space is "any key" for TAP TO START and nothing else: the on/off toggle was removed
    // (2026-11-27, children pressed it by accident and the water stopped).
    // Holding Space is the same as tapping it again and again: a blast every SPACE_REPEAT_MS.
    let lastRepeat = 0;
    this._scene.events.on(Phaser.Scenes.Events.UPDATE, (time: number) => {
      if (!this._keys.space.isDown) return;
      if (time - lastRepeat < SPACE_REPEAT_MS) return;
      lastRepeat = time;
      this.emit('press');
      this.emit('blast');
    });
    this._keys.space.on('down', () => {
      this._registerFirstInput();
      // Space is the trigger while held (never an on/off switch): each press is a blast.
      this.emit('press');
      this.emit('blast');
    });
    // On release, not press: a held key repeats, and Poki's reviewers flag SDK events fired by a held key.
    this._keys.esc.on('up', () => {
      notePauseCause('player');
      this.emit('pause');
    });
    // Losing the window pauses too, and coming back resumes by itself (systems/awayPause.ts).
    this._stopAway = watchAwayPause(() => this.emit('pause'));
    for (const key of [this._keys.left, this._keys.right, this._keys.a, this._keys.d]) {
      key.on('down', () => this._registerFirstInput());
    }

    scene.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      // Excluded ids are fingers resting on a move/pause button. Without this
      // check the crosshair tracked THEM: in the standard mobile grip (left
      // thumb on the move button, right thumb firing) the aim snapped to the
      // bottom-left corner on every micro-movement of the moving thumb, so
      // moving and firing at once — the whole §6.3 control scheme — sprayed
      // water at the floor. `pointerdown` had this guard; `pointermove` did not.
      if (this._excludedPointerIds.has(pointer.id)) return;
      // Moving the mouse over the game is a first input too (2026-12-07: a playtester sat on the
      // start button for 34 seconds and one on a phone for 28; nothing should wait for a press).
      this._registerFirstInput();
      this._lastWasTouch = pointer.wasTouch;
      if (pointer.wasTouch && this.touchSteers) return;
      this._hasAimed = true;
      this._pointerX = pointer.worldX;
      this._pointerY = pointer.worldY - (pointer.wasTouch ? this.touchLift : 0);
    });
    scene.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this._registerFirstInput();
      // A touch already claimed by a move button (see `claimPointer`) is
      // real gameplay input for "has the player started," but must never
      // register as aim/fire or count toward the two-finger pause gesture.
      if (this._excludedPointerIds.has(pointer.id)) return;
      if (pointer.wasTouch && this.stickRegion?.(pointer.worldX, pointer.worldY)) {
        this._excludedPointerIds.add(pointer.id);
        return;
      }
      this._lastWasTouch = pointer.wasTouch;
      if (!(pointer.wasTouch && this.touchSteers)) {
        this._hasAimed = true;
        this._pointerX = pointer.worldX;
        this._pointerY = pointer.worldY - (pointer.wasTouch ? this.touchLift : 0);
      }
      this._downs.set(pointer.id, { x: pointer.worldX, y: pointer.worldY, at: scene.time.now });
      this.emit('press');
      // Every press is a blast at the aim (scenes/game/TapBlast.ts); read the point with getPointer().
      this.emit('blast');
    });
    scene.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      const down = this._downs.get(pointer.id);
      this._downs.delete(pointer.id);
      if (
        down &&
        !this._excludedPointerIds.has(pointer.id) &&
        isTapPress(
          scene.time.now - down.at,
          Math.hypot(pointer.worldX - down.x, pointer.worldY - down.y),
        )
      ) {
        this.emit('tap');
      }
      // The scene-wide listener, not the button's own zone handler, clears a
      // claimed finger: the zone's handler fires first for the same native
      // event, so releasing there would make the id look un-excluded here.
      this._excludedPointerIds.delete(pointer.id);
    });
  }

  /**
   * Drops every piece of held pointer state. Required around a scene pause:
   * `scene.pause()` runs synchronously inside the pointerdown that triggered
   * it, and a paused Phaser scene receives NO input at all (InputPlugin.update
   * bails while `canInput()` is false, and events are dispatched live with no
   * queue or replay). So the touchends that end the two-finger pause gesture
   * are discarded outright, leaving held state stuck: `_pointerDown` true so
   * the cannon fires by itself on resume, or an excluded id never released so
   * that finger is deadened for the rest of the round. Found by spec audit,
   * 2026-09-12 — the two-finger gesture that made this catastrophic is gone
   * now, but a pause can still land mid-touch via the button or ESC.
   */
  resetPointerState(): void {
    this._excludedPointerIds.clear();
    this._downs.clear();
  }

  /**
   * Marks a touch as belonging to a move button, not aim/fire — called by
   * an on-screen control on its own zone's `pointerdown`. Phaser fires an
   * interactive object's own listener before the scene-wide one below for
   * the same native event, so this always lands in time to suppress it.
   */
  claimPointer(pointerId: number): void {
    this._excludedPointerIds.add(pointerId);
  }

  /**
   * Releases a pointer claimed by `claimPointer` — call ONLY from that same
   * button's `pointerout` (finger dragged off the button without lifting).
   * Never call this from a `pointerup` handler: the scene-wide `pointerup`
   * listener above must be the one to observe and clear the exclusion for
   * a lifted pointer, or its own check races against an early release (see
   * that handler's comment).
   */
  releasePointer(pointerId: number): void {
    this._excludedPointerIds.delete(pointerId);
  }

  /** Raw pointer/touch position, pre-snap — pass through resolveAim() before using. */
  getPointer(): { x: number; y: number } {
    if (this._override) return { x: this._override.x, y: this._override.y };
    return { x: this._pointerX, y: this._pointerY };
  }

  /** True while Space is held. */
  isSpaceDown(): boolean {
    return this._keys.space.isDown;
  }

  /** True while a finger or button is down on the wall, or Space is held: the trigger is held. */
  isFireHeld(): boolean {
    return this._downs.size > 0 || this._keys.space.isDown || (this.extraHeld?.() ?? false);
  }

  /** The aim dial's point (null when it lets go: the pointer then stays where the dial left it). */
  setAimOverride(point: { x: number; y: number } | null, touch = true): void {
    if (point) {
      this._override = { x: point.x, y: point.y };
      this._hasAimed = true;
      if (touch) this._lastWasTouch = true;
      return;
    }
    if (this._override) {
      this._pointerX = this._override.x;
      this._pointerY = this._override.y;
    }
    this._override = null;
  }

  /** True when the latest aim input was a finger (1:1 aim, no reticle); false for mouse/trackpad. */
  isTouchAim(): boolean {
    return this._lastWasTouch;
  }

  /** True once a pointer or finger has moved or touched down; before that the scene aims by default. */
  hasAimed(): boolean {
    return this._hasAimed && !this._mouseOutside.outside;
  }

  /** True while a mouse is off the game canvas (the aim parks on the nearest instrument until it is back). */
  mouseOutside(): boolean {
    return this._mouseOutside.outside;
  }

  /** Detaches every listener — call from the owning scene's shutdown handler. */
  destroy(): void {
    this._scene.input.off('pointermove');
    this._scene.input.off('pointerdown');
    this._scene.input.off('pointerup');
    this._excludedPointerIds.clear();
    this._stopAway();
    this._mouseOutside.destroy();
    this.removeAllListeners();
  }

  private _registerFirstInput(): void {
    if (this._hasFiredFirstInput) return;
    this._hasFiredFirstInput = true;
    this.emit('first-input');
  }
}
