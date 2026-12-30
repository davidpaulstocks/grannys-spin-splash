/**
 * What the sling lesson needs of `tapfirst`: whether a pull was ever made, which creatures stand still, and which lesson
 * (tap or pull) is due. Pure parts are in `tapfirstRules.ts`; the lesson's drawing stays in `SlingTeach`.
 */

import Phaser from 'phaser';

import type { CarnivalFire } from '../CarnivalFire';
import { TAPFIRST } from './tapfirst.data';
import { tapfirstArm } from './tapfirstArm';
import { isPull, lessonKind, pullDue, stillIds, type LessonKind, type Spot } from './tapfirstRules';

export class TapfirstLesson {
  private _pulled = false;
  private _pullShown = false;
  private _down: { x: number; y: number } | null = null;
  private _past: Spot[] = [];
  private _pastAt = 0;
  private _still = new Set<number>();
  private _clock = 0;
  private _playMs = 0;
  private readonly _off: (() => void)[] = [];

  constructor(
    scene: Phaser.Scene,
    private readonly _fire: CarnivalFire,
  ) {
    if (tapfirstArm() !== 'on') return;
    const down = (p: Phaser.Input.Pointer): void => {
      this._down = { x: p.worldX, y: p.worldY };
    };
    const move = (p: Phaser.Input.Pointer): void => {
      if (this._down && p.isDown && isPull(this._down, { x: p.worldX, y: p.worldY })) this._pulled = true;
    };
    scene.input.on('pointerdown', down);
    scene.input.on('pointermove', move);
    this._off.push(() => scene.input.off('pointerdown', down), () => scene.input.off('pointermove', move));
  }

  /** True when this session's lesson is the tap one (the arm is on). */
  get active(): boolean {
    return tapfirstArm() === 'on';
  }

  private _input() {
    return {
      arm: tapfirstArm(),
      shots: this._fire.shots,
      pulled: this._pulled,
      pullShown: this._pullShown,
      liveMs: this._playMs,
    };
  }

  /** The pull's one showing is due now. */
  pullDue(): boolean {
    return pullDue(this._input());
  }

  /** The lesson to act out. */
  kind(): LessonKind {
    return lessonKind(this._input());
  }

  /** The pull's one cycle has played: never again. */
  pullDone(): void {
    this._pullShown = true;
  }

  /** Play time so far, ms (frames the scene was in play; not the session's input-gated live clock, which stops while nothing is pressed). */
  get playMs(): number {
    return this._playMs;
  }

  /** Watches the creatures a window at a time so `stillTarget` can tell who stands still. */
  frame(dtMs: number): void {
    if (!this.active) return;
    this._playMs += dtMs;
    this._clock += dtMs;
    if (this._clock - this._pastAt < TAPFIRST.stillWindowMs) return;
    const now = this._spots();
    this._still = stillIds(this._past, now);
    this._past = now;
    this._pastAt = this._clock;
  }

  private _spots(): Spot[] {
    return this._fire.host
      .assistTargets()
      .filter((e) => !e.t.fixed && !e.t.prize)
      .map((e) => ({ id: e.id, x: e.t.x, y: e.t.y }));
  }

  /** The creature the pull lesson should aim at: one that stands still, if any. */
  stillTarget(muzzle: { x: number; y: number }): { x: number; y: number } | null {
    let best: { x: number; y: number } | null = null;
    let bestD = Infinity;
    for (const e of this._fire.host.assistTargets()) {
      if (e.t.fixed || e.t.prize || !this._still.has(e.id) || e.t.y > muzzle.y - 120) continue;
      const d = Math.abs(e.t.x - muzzle.x) * 1.5 + Math.abs(e.t.y - (muzzle.y - 360));
      if (d < bestD) {
        bestD = d;
        best = { x: e.t.x, y: e.t.y };
      }
    }
    return best;
  }

  /** True once a still creature exists or the wait has run out. */
  pullReady(liveMs: number): boolean {
    return this._still.size > 0 || liveMs >= TAPFIRST.pullAtMs + TAPFIRST.pullWaitStillMs;
  }

  destroy(): void {
    this._off.forEach((o) => o());
  }
}
