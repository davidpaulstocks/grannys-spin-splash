/**
 * The way into the Line-Up from play: a badge showing the launcher Granny is holding, with two cards
 * fanned behind it for the collection (`pip/PipBadge.ts`), beside the pause button
 * (`hud/hudLayout.collectionLayout`). It replaced a small icon of fanned cards that the owner could not
 * read (2026-12-24: "I don't know what this little icon is... it looks cheap and crap"). The owner,
 * 2026-12-23: "We just paused the game by mistake by pressing the blaster icon". So it opens the
 * Line-Up only when it is held (`HOLD_MS`, about a third of a second) while a gold ring fills round it
 * (`ui/hold/pressHold.ts`). Its zone claims the pointer so the press never starts a sling pull; a quick
 * tap on it is handed back to play as an ordinary throw (`onTap`), so a child tapping near the top is
 * never stopped. The game is paused only when the hold completes. It steps aside with the bar. A new
 * player is shown the hold once by the painted hand (`pip/PipHand.ts`); a launcher newly put in her
 * hands twinkles on it for a while.
 */

import type Phaser from 'phaser';

import {
  holdDue,
  holdMove,
  holdProgress,
  holdRelease,
  holdStart,
  type Hold,
} from '../../../ui/hold/pressHold';
import { claim, unclaim } from '../controls/schemeTypes';
import { HUD } from '../hud/hud.data';
import { LADDER } from '../shop/launcherEconomy';
import { PipBadge } from './pip/PipBadge';
import { PipHand } from './pip/PipHand';
import { newGlowOn } from './pip/pipRules';

/**
 * Whether the badge shows in play at all. Off since 2026-12-25: the owner, on his phone, read it as "two
 * cards sat behind an icon in the middle, one red, one blue... I don't know what they're for". The
 * newest launcher is put in her hands by itself, so play needs no way into the Line-Up; the class stays
 * for a screen between worlds to use.
 */
export const PIP_IN_PLAY: boolean = HUD.collection.inPlay;

const DEPTH = 69;
/** A hold survives the pip hiding for this long, ms. */
const HIDE_CANCEL_MS = 900;
/** The face's size when the layout names none (the portrait face). */
const DEFAULT_FACE = 84;

/** Where the badge is: its centre, its square press zone and its face's diameter. */
export interface PipSpot {
  readonly x: number;
  readonly y: number;
  readonly zone: number;
  readonly face?: number;
}

export class LineUpPip {
  private readonly _badge: PipBadge;
  private readonly _hand: PipHand;
  private readonly _zone: Phaser.GameObjects.Zone;
  private _hold: Hold | null = null;
  /** When it last stepped aside (-1 while shown). */
  private _hiddenAt = -1;
  private _lastNow = -1;
  private _held: string | null = null;
  /** The highest rung held so far: only a launcher above it twinkles (not an older one put back in her hands). */
  private _best = -1;
  /** When the badge was first seen with a new launcher in her hands (-1: none since it was opened). */
  private _newSince = -1;
  /** A new launcher is in her hands and the badge has not been seen since (its sparkle starts when it is). */
  private _newPending = false;
  private readonly _move = (p: Phaser.Input.Pointer): void => {
    if (this._hold && p.id === this._hold.id) this._hold = holdMove(this._hold, p.worldX, p.worldY);
  };
  private readonly _up = (p: Phaser.Input.Pointer): void => {
    const h = this._hold;
    if (!h || p.id !== h.id) return;
    this._hold = null;
    unclaim(p.id);
    this._badge.setProgress(0);
    const kind = holdRelease(h, this._scene.time.now);
    if (kind === 'tap' || kind === 'slide') this._onTap(p);
  };

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _onOpen: (from: { x: number; y: number }) => void,
    /** A quick tap on the pill: play's own tap-throw at the pointer. */
    private readonly _onTap: (p: Phaser.Input.Pointer) => void,
    /** The launcher in her hands (its picture is on the badge). */
    private readonly _heldId: () => string | null = () => null,
  ) {
    this._badge = new PipBadge(_scene, DEPTH);
    this._hand = new PipHand(_scene, DEPTH + 3);
    this._zone = _scene.add.zone(0, 0, 96, 96).setDepth(DEPTH).setInteractive();
    this._zone.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this._hold) return;
      claim(p.id);
      this._hand.stop();
      this._hold = holdStart(p.id, p.worldX, p.worldY, _scene.time.now);
    });
    _scene.input.on('pointermove', this._move);
    _scene.input.on('pointerup', this._up);
    _scene.input.on('pointerupoutside', this._up);
  }

  /** Places it at `at` (its centre and its square press zone); hidden when `visible` is false. */
  update(at: PipSpot, visible: boolean): void {
    const now = this._scene.time.now;
    const dt = this._lastNow < 0 ? 0 : Math.max(0, Math.min(100, now - this._lastNow));
    this._lastNow = now;
    this._watchHeld(now, visible);
    this._badge.place(at.x, at.y, at.face ?? DEFAULT_FACE, visible);
    this._zone.setPosition(at.x, at.y).setSize(at.zone, at.zone);
    if (this._zone.input) {
      this._zone.input.enabled = visible;
      const area = this._zone.input.hitArea as Phaser.Geom.Rectangle | undefined;
      area?.setTo(0, 0, at.zone, at.zone);
    }
    if (visible) this._hiddenAt = -1;
    else if (this._hiddenAt < 0) this._hiddenAt = now;
    // A blink of hiding (a hit-stop, a coin burst) keeps the hold; the Line-Up never opens while hidden,
    // and a hold hidden for longer is let go.
    if (!visible) {
      this._hand.step(at.x, at.y, false, dt, now);
      if (this._hold && now - this._hiddenAt > HIDE_CANCEL_MS) {
        unclaim(this._hold.id);
        this._hold = null;
        this._badge.setProgress(0);
      }
      return;
    }
    if (this._hold) return this._tick(at.x, at.y);
    const fill = this._hand.step(at.x, at.y, true, dt, now);
    this._badge.setProgress(Math.max(0, fill));
  }

  /** Where the pill is (also while it is stepped aside for a moment): a won launcher's old one flies here. */
  point(): { x: number; y: number } {
    return this._badge.point();
  }

  /** A swell and back (the old launcher has arrived in the collection). */
  pulse(): void {
    if (!this._hold) this._badge.pulse();
  }

  /** The launcher in her hands, each frame: a new one goes on the face and twinkles for a while. */
  private _watchHeld(now: number, visible: boolean): void {
    const id = this._heldId();
    if (id !== this._held) {
      const rung = id === null ? -1 : LADDER.indexOf(id);
      if (this._held !== null && rung > this._best) this._newPending = true;
      this._best = Math.max(this._best, rung);
      this._held = id;
      this._badge.setHeld(id);
    }
    if (this._newPending && visible) {
      this._newPending = false;
      this._newSince = now;
    }
    this._badge.setNew(newGlowOn(this._newSince, now));
  }

  /** The hold, each frame: the ring fills and the badge swells; full, the Line-Up opens. */
  private _tick(x: number, y: number): void {
    const h = this._hold;
    if (!h) return;
    const now = this._scene.time.now;
    this._badge.setProgress(holdProgress(h, now));
    if (!holdDue(h, now)) return;
    // The finger is still down, but its release lands in the Line-Up (this scene pauses): let it go now.
    this._hold = null;
    unclaim(h.id);
    this._badge.setProgress(0);
    this._newSince = -1;
    this._newPending = false;
    this._hand.learnt();
    this._onOpen({ x, y });
  }

  destroy(): void {
    this._scene.input.off('pointermove', this._move);
    this._scene.input.off('pointerup', this._up);
    this._scene.input.off('pointerupoutside', this._up);
    this._badge.destroy();
    this._hand.destroy();
    this._zone.destroy();
  }
}
