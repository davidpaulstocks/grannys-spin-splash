/**
 * The last padlock's burst: its six painted pieces (the shackle's halves, the body's halves, the keyhole
 * plate, a rivet) fly out from where they sit on it, thrown up, spinning and falling as they fade, and
 * the gems set in it fly with them. A fixed pool of pictures driven by one tween (it keeps time with the
 * cage's own flying pieces, which run on tweens too), no per-frame Graphics. On a slow phone the pieces do
 * not spin and the gems do not fly.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { BURST, PADLOCK } from './goal.data';
import { PADLOCK_GEM_SHARE, PADLOCK_PIECES, PADLOCK_SOCKETS } from './padlockArt.data';
import { PADLOCK_ART, breakReady } from './padlockPictures';
import { burstFlights, flightAt, type BurstPart, type Flight, type LockPose } from './padlockRules';

/** How a burst is timed: by its own tween (the big padlock), or stepped by its owner each frame for `ms` (a pip). */
export interface BreakTiming {
  readonly ms: number;
}

export class PadlockBreak {
  private readonly _pieces: Phaser.GameObjects.Image[];
  private readonly _gems: Phaser.GameObjects.Image[];
  private _tween: Phaser.Tweens.Tween | null = null;
  /** A stepped burst in the air: its pictures, flights and how far through (0 to 1). */
  private _run: { imgs: Phaser.GameObjects.Image[]; flights: Flight[]; t: number } | null = null;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _stepped: BreakTiming | null = null,
  ) {
    const mk = (): Phaser.GameObjects.Image =>
      _scene.add.image(0, 0, '__DEFAULT').setVisible(false).setDepth(PADLOCK.breakDepth);
    this._pieces = PADLOCK_ART.pieces.map(mk);
    this._gems = PADLOCK_ART.gems.map(mk);
  }

  /** True while pieces are in the air. */
  get flying(): boolean {
    return this._tween !== null || this._run !== null;
  }

  /** Moves a stepped burst on by `dtMs` (real ms); nothing for a tweened one. */
  step(dtMs: number): void {
    const r = this._run;
    if (!r || !this._stepped) return;
    r.t += dtMs / this._stepped.ms;
    if (r.t >= 1) return this._hideAll();
    this._place(r.imgs, r.flights, r.t);
  }

  /**
   * Bursts the padlock drawn at `pose`, with its first `gems` gems set; returns false when the pieces'
   * pictures are not in yet (the padlock then simply goes with the cage).
   */
  play(pose: LockPose, gems: number): boolean {
    if (!breakReady(this._scene)) return false;
    this.stop();
    // A gem is as wide as it is tall: its width as a share of the canvas's width.
    const gemW = (PADLOCK_GEM_SHARE * pose.h) / Math.max(1, pose.w);
    const parts: BurstPart[] = PADLOCK_PIECES.map((p) => ({ ...p, lift: 1, spin: 1 }));
    const imgs = this._pieces.map((img, i) => img.setTexture(PADLOCK_ART.pieces[i] ?? '__DEFAULT'));
    if (!LOW_POWER) {
      PADLOCK_SOCKETS.slice(0, gems).forEach((s, i) => {
        const g = this._gems[i];
        const key = PADLOCK_ART.gems[i];
        if (!g || !key) return;
        parts.push({
          ...s,
          w: gemW,
          h: PADLOCK_GEM_SHARE,
          lift: BURST.gemLift,
          spin: BURST.gemSpin,
        });
        imgs.push(g.setTexture(key));
      });
    }
    const flights = burstFlights(pose, parts, LOW_POWER);
    this._place(imgs, flights, 0);
    if (this._stepped) {
      this._run = { imgs, flights, t: 0 };
      return true;
    }
    this._tween = this._scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: BURST.ms,
      onUpdate: (tw) => this._place(imgs, flights, tw.getValue() ?? 1),
      onComplete: () => this._hideAll(),
    });
    return true;
  }

  private _place(imgs: Phaser.GameObjects.Image[], flights: readonly Flight[], t: number): void {
    imgs.forEach((img, i) => {
      const f = flights[i];
      if (!f) return;
      const at = flightAt(f, t);
      img
        .setVisible(at.alpha > 0.01)
        .setPosition(at.x, at.y)
        .setDisplaySize(f.w, f.h)
        .setRotation(at.angle)
        .setAlpha(at.alpha);
    });
  }

  /** Ends a burst at once and hides its pieces. */
  stop(): void {
    this._tween?.stop();
    this._hideAll();
  }

  private _hideAll(): void {
    this._tween = null;
    this._run = null;
    for (const img of [...this._pieces, ...this._gems]) img.setVisible(false);
  }

  /** Stops a burst and removes its pictures (the scene is closing). */
  destroy(): void {
    this._tween?.stop();
    this._tween = null;
    this._run = null;
    for (const img of [...this._pieces, ...this._gems]) img.destroy();
  }
}
