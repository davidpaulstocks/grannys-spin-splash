/**
 * The mouse scheme's press from anywhere on the stage (rules in `dragRules.ts`): it is decided on
 * movement, so there is no zone to hit. A press dragged past a few px is handed to the sling as a
 * drag-back from the press point (the band, pouch, gauge and lock-on are the sling's own, as on touch);
 * a press dragged any other way is a sweep that throws at the cursor again and again (`dragRules.ts`);
 * a press let go first is a click at the press point; a press held still repeats. A press already on a
 * locked target may throw at once (`instant`), so a click on a creature feels as quick as the press. A press the sling owns
 * already (beside the blaster, or a finger) and a press a HUD button has claimed are not seen here.
 */

import type Phaser from 'phaser';

import { deskClicking } from '../deskclick/deskclickRules';
import { decidePress, releaseIsClick, repeats, type PressKind } from './dragRules';
import { PRESS_STALE_MS, isStale, onPageLeave, pressClock, releaseCancelled } from './pressWatch';
import { claim, isClaimed, unclaim } from './schemeTypes';
import type { Pt } from './slingRules';

/** What the mouse scheme does with a decided press. */
export interface PressHandlers {
  /** Whether this scheme takes the press at all (not a finger, not one the sling already owns). */
  accepts(p: Phaser.Input.Pointer): boolean;
  /** The press went down (the scheme's bookkeeping: not a throw). */
  pressed(): void;
  /** Optional: throw at once on the press at `at`; true when it threw (its release is then no click). */
  instant?(at: Pt): boolean;
  /** Let go without moving: a click at `at`, the press point. */
  click(at: Pt): void;
  /** Held still: the first throw of a hold, at the pointer. */
  hold(at: Pt): void;
  /** Dragged: hand the press to the sling, pulled from `anchor` and drawn since `downAt`. */
  pull(p: Phaser.Input.Pointer, anchor: Pt, downAt: number): void;
}

export class PressSplit {
  private _id: number | null = null;
  /** When the press was taken, on the watchdog's clock. */
  private _takenAt = 0;
  private _press: Pt = { x: 0, y: 0 };
  private _at: Pt = { x: 0, y: 0 };
  private _downAt = 0;
  private _kind: PressKind = 'pending';
  /** The press threw on the way down (`instant`): letting go is not a second throw. */
  private _fired = false;
  private readonly _off: (() => void)[] = [];

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _h: PressHandlers,
  ) {
    const input = _scene.input;
    const down = (p: Phaser.Input.Pointer): void => {
      if (this._id !== null || isClaimed(p.id) || !_h.accepts(p)) return;
      this._id = p.id;
      this._takenAt = pressClock();
      claim(p.id);
      this._press = this._at = { x: p.worldX, y: p.worldY };
      this._downAt = _scene.time.now;
      this._kind = 'pending';
      _h.pressed();
      this._fired = _h.instant?.(this._press) ?? false;
    };
    const move = (p: Phaser.Input.Pointer): void => {
      if (p.id !== this._id) return;
      this._at = { x: p.worldX, y: p.worldY };
      this._decide(p);
    };
    const up = (p: Phaser.Input.Pointer): void => {
      if (p.id !== this._id) return;
      const at = { x: p.worldX, y: p.worldY };
      const click =
        this._kind === 'pending' &&
        !this._fired &&
        !releaseCancelled(p) &&
        releaseIsClick(this._press, at);
      this._end();
      if (click) _h.click(this._press);
    };
    input.on('pointerdown', down);
    input.on('pointermove', move);
    input.on('pointerup', up);
    input.on('pointerupoutside', up);
    this._off.push(
      () => input.off('pointerdown', down),
      () => input.off('pointermove', move),
      () => input.off('pointerup', up),
      () => input.off('pointerupoutside', up),
      // The window blurring or the tab hiding lets a press go with no throw: its release may never come.
      onPageLeave(() => this._end()),
    );
  }

  /** A hold or a sweep is under way (the scheme repeats its throws at the cursor). */
  get holding(): boolean {
    return this._id !== null && repeats(this._kind);
  }

  /** Per frame: a press held still long enough becomes a hold even with no move to report. */
  update(): void {
    this._guardDown();
    if (this._id === null || this._kind !== 'pending') return;
    const p = this._scene.input.manager.pointers.find((q) => q.id === this._id);
    if (p) this._decide(p);
  }

  /** A hold or sweep whose pointer is no longer down (its release was never heard) stops repeating now. */
  private _guardDown(): void {
    if (this._id === null) return;
    const p = this._scene.input.manager.pointers.find((q) => q.id === this._id);
    if (p && !p.isDown) this._end();
  }

  /** A press whose pointer has been up for `maxAgeMs` with no release heard is let go (`pressWatch.ts`). */
  watchdog(now: number, down: (id: number) => boolean, maxAgeMs = PRESS_STALE_MS): void {
    if (this._id !== null && isStale(this._takenAt, now, down(this._id), maxAgeMs)) this._end();
  }

  private _decide(p: Phaser.Input.Pointer): void {
    const was = this._kind;
    this._kind = decidePress(was, this._press, this._at, this._scene.time.now - this._downAt);
    // Point, click, hit: a press that has thrown is the button held on a creature, wherever it moves; never a pull.
    if (this._kind === 'pull' && this._fired && deskClicking()) this._kind = 'sweep';
    if (this._kind === was) return;
    if (repeats(this._kind)) return was === 'pending' ? this._h.hold(this._at) : undefined;
    // A pull: the sling takes the pointer from here (its own move and release listeners follow it).
    const anchor = this._press;
    const downAt = this._downAt;
    this._end();
    this._h.pull(p, anchor, downAt);
  }

  private _end(): void {
    if (this._id !== null) unclaim(this._id);
    this._id = null;
    this._kind = 'pending';
    this._fired = false;
  }

  destroy(): void {
    this._off.forEach((f) => f());
    this._end();
  }
}
