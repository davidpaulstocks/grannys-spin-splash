/**
 * The autopilot (Poki playtests, 2026-12-19: about four in ten newcomers leave in the first 10 to
 * 25 seconds, many with the mouse parked and the stream on one instrument). In a newcomer's first
 * places, when nothing has moved for 2.5 s, the blaster takes over: it glides its stream from the
 * quietest instrument to the next while the hint hand drifts along, so the band keeps playing and
 * the coins keep flowing. Any pointer, touch or key hands control straight back with a glint. It
 * never buys and never breaks a padlock itself: it only waters. Rules: autopilotRules.ts.
 */

import Phaser from 'phaser';

import { MAX_SPINNER_SPEED } from '../../../entities/spinner/spinner.data';
import type { ConcertKit } from '../concertKit.types';
import { AutopilotHand } from './AutopilotHand';
import { NextRing } from './NextRing';
import {
  autopilotEligible,
  autopilotStarts,
  nextRingShows,
  glideToward,
  pickSweepTarget,
  type AutopilotGate,
} from './autopilotRules';

/** What the scene tells the autopilot about the visit; the rest it reads from the kit each frame. */
export interface AutopilotContext {
  readonly finale: boolean;
  readonly complete: boolean;
  readonly completedPlaces: number;
  readonly placeIndex: number;
  /** An ad, pause, climax or departure owns the stage. */
  readonly busy: () => boolean;
  /** A Dry-ling, thief, blocker, guest or thrown musician is out. */
  readonly menace: () => boolean;
  /** A phone's coach is showing the player how to drag the gun. */
  readonly coaching: () => boolean;
  /** Padlocks broken so far in this place. */
  readonly padlocks: () => number;
}

export class Autopilot {
  private readonly _hand: AutopilotHand;
  private readonly _ring: NextRing;
  private _openedAt: number;
  private _lastInputAt: number;
  private _active = false;
  private _point = { x: 0, y: 0 };
  private _targetId: number | null = null;
  private _dwellMs = 0;
  private _handBacks = 0;

  constructor(
    private readonly _kit: ConcertKit,
    private readonly _ctx: AutopilotContext,
  ) {
    const scene = _kit.scene;
    this._hand = new AutopilotHand(scene);
    this._ring = new NextRing(_kit, _ctx);
    this._openedAt = scene.time.now;
    this._lastInputAt = scene.time.now;
    const touched = (p?: Phaser.Input.Pointer): void => this._input(p);
    scene.input.on('pointermove', touched);
    scene.input.on('pointerdown', touched);
    const key = (): void => touched();
    scene.input.keyboard?.on('keydown', key);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.input.off('pointermove', touched);
      scene.input.off('pointerdown', touched);
      scene.input.keyboard?.off('keydown', key);
      this._hand.destroy();
      this._ring.destroy();
    });
  }

  /** True while the blaster is playing itself. */
  get active(): boolean {
    return this._active;
  }

  /** How many times control has been handed back (dev tools). */
  get handBacks(): number {
    return this._handBacks;
  }

  /** One frame (scene clock `now`, ms; `delta` ms). */
  update(now: number, delta: number): void {
    const kit = this._kit;
    // A place built hidden under a live hand-over starts its visit (and its idle clock) when it is shown.
    if (!kit.scene.sys.isVisible()) {
      this._openedAt = now;
      this._lastInputAt = now;
      this._ring.update(0, false);
      return;
    }
    const held = kit.scene.input.manager.pointers.some((p) => p.isDown) || kit.input.isSpaceDown();
    if (held) this._lastInputAt = now;
    const gate: AutopilotGate = {
      finale: this._ctx.finale,
      complete: this._ctx.complete,
      completedPlaces: this._ctx.completedPlaces,
      placeIndex: this._ctx.placeIndex,
      openMs: now - this._openedAt,
      busy: this._ctx.busy(),
      menace: this._ctx.menace(),
      coaching: this._ctx.coaching(),
    };
    const eligible = autopilotEligible(gate);
    this._ring.update(now - this._openedAt, nextRingShows(gate));
    if (this._active && (!eligible || held)) this._stop(false);
    if (!this._active && autopilotStarts(eligible, now - this._lastInputAt, gate.coaching)) {
      this._start();
    }
    if (!this._active) {
      this._hand.update(now, null, 0);
      return;
    }
    this._steer(now, delta);
  }

  private _start(): void {
    this._active = true;
    this._targetId = null;
    this._dwellMs = 0;
    this._point = { ...this._kit.fire.hand };
  }

  /** Any pointer, touch or key: the clock restarts and, if the blaster was playing itself, control goes back. */
  private _input(p?: Phaser.Input.Pointer): void {
    this._lastInputAt = this._kit.scene.time.now;
    if (this._active) this._stop(true, p);
  }

  private _stop(glint: boolean, p?: Phaser.Input.Pointer): void {
    if (!this._active) return;
    this._active = false;
    this._handBacks += glint ? 1 : 0;
    const kit = this._kit;
    // Letting go copies the override into the pointer: put the player's real position there first.
    const real = p ?? kit.scene.input.activePointer;
    const lift = real.wasTouch ? kit.input.touchLift : 0;
    kit.input.setAimOverride({ x: real.worldX, y: real.worldY - lift }, false);
    kit.input.setAimOverride(null, false);
    // A finger's water flows only on the trigger: the player's own touch holds it from here.
    if (kit.fire.holdToFire) kit.fire.fireHeld = false;
    if (glint) this._hand.handBack(this._point);
    this._hand.update(kit.scene.time.now, null, 0);
  }

  private _steer(now: number, delta: number): void {
    const kit = this._kit;
    const band = kit.wall.spinners.map((s) => ({
      id: s.id,
      x: s.x,
      y: s.y,
      charge: s.playingSpeed / MAX_SPINNER_SPEED,
      radius: s.hitRadius,
    }));
    this._dwellMs += delta;
    const next = pickSweepTarget(band, this._targetId, this._dwellMs);
    if (next !== this._targetId) {
      this._targetId = next;
      this._dwellMs = 0;
    }
    const target = band.find((b) => b.id === this._targetId) ?? null;
    if (!target) {
      this._hand.update(now, null, 0);
      return;
    }
    this._point = glideToward(this._point, target, delta);
    kit.input.setAimOverride(this._point, false);
    // A finger's water flows only while the trigger is held: the autopilot holds it.
    if (kit.fire.holdToFire) kit.fire.fireHeld = true;
    this._hand.update(now, this._point, target.radius);
  }
}
