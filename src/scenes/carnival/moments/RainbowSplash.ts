/**
 * RAINBOW SPLASH, what a long chain earns: a wet rainbow springs out of the grass at the left, bends over
 * the wall and lands on the right, and everything its head passes pops, one by one, by the very route a
 * bomb's hit takes. The arc stands a beat, dripping, and fades from its first foot. One texture (a wedge)
 * drawn `wedges` times; nothing is redrawn.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { view } from '../../../utils/view';
import { canPop, popOne, type BlastOrder } from '../charge/blastHost';
import { playBottom } from '../playArea';
import type { ScenePieces } from '../sceneHosts';
import type { Hittable } from '../controls/fire.types';
import { MOMENT_ART, WEDGE } from './momentArt';
import type { MomentFx } from './MomentFx';
import { letterPop, passMs, sweepK } from './momentRules';
import { momentSound } from './momentSound';
import { MOMENT_DEPTH, RAINBOW_SPLASH as R } from './moments.data';

const DRIP_EVERY_MS = 70;

export class RainbowSplash {
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _wedges: Phaser.GameObjects.Image[] = [];
  private readonly _feet: Phaser.GameObjects.Image[] = [];
  private _ms = -1;
  private _drip = 0;
  private _rx = 1;
  private _ry = 1;
  /** Things popped by the last one (debug). */
  popped = 0;
  private _added = 0;
  /** Each thing is popped once by one rainbow, whatever becomes of it. */
  private readonly _done = new Set<number>();

  constructor(
    private readonly _p: () => ScenePieces,
    private readonly _fx: MomentFx,
    scene: Phaser.Scene,
  ) {
    this._box = scene.add.container(0, 0).setDepth(MOMENT_DEPTH.rainbow).setVisible(false);
    for (let i = 0; i < R.wedges; i++) {
      const a = Math.PI * (1 - (i + 0.5) / R.wedges);
      const mid = WEDGE.outer - WEDGE.depth / 2;
      const img = scene.make
        .image({ x: Math.cos(a) * mid, y: -Math.sin(a) * mid, key: MOMENT_ART.wedge }, false)
        .setRotation(Math.PI / 2 - a)
        .setVisible(false);
      this._box.add(img);
      this._wedges.push(img);
    }
    for (let i = 0; i < 2; i++)
      this._feet.push(
        scene.add
          .image(0, 0, MOMENT_ART.cloud)
          .setDepth(MOMENT_DEPTH.rainbow + 0.1)
          .setVisible(false),
      );
  }

  get active(): boolean {
    return this._ms >= 0;
  }

  /** It starts now; what is on the wall is what it pops. */
  start(): void {
    const w = view.right - view.left;
    const h = playBottom() - view.top;
    this._rx = w * (view.portrait ? 0.56 : 0.47);
    this._ry = h * (view.portrait ? 0.72 : 0.84);
    this._box
      .setPosition(view.centreX, playBottom() + 10)
      .setScale(this._rx / WEDGE.outer, this._ry / WEDGE.outer)
      .setAlpha(1)
      .setVisible(true);
    this._ms = 0;
    this._drip = 0;
    this.popped = 0;
    this._added = 0;
    this._done.clear();
  }

  /** How many creatures on the wall a rainbow would reach now: it waits for a crowd worth it. */
  crowd(): number {
    return this._reach(this._p()).length;
  }

  /** The live creatures on the screen (never a prop, a gong, the singer or the villain). */
  private _reach(p: ScenePieces): Hittable[] {
    return p
      .hittables()
      .filter(
        (t) => t.kind === 'target' && t.x > view.left - 20 && t.x < view.right + 20 && canPop(p, t),
      );
  }

  /** Whatever the arc's head has gone past, and whatever walks under it while it stands, pops. */
  private _popPassed(): void {
    if (this.popped >= R.maxPops) return;
    const p = this._p();
    const order = {
      muzzle: { x: view.centreX, y: playBottom() },
      angle: -Math.PI / 4,
      shape: { length: 1 },
      things: [],
    } as unknown as BlastOrder;
    let now = 0;
    for (const t of this._reach(p)) {
      if (now >= R.popsAFrame || this.popped >= R.maxPops) return;
      if (this._done.has(t.id) || passMs(t.x, view.centreX, this._rx) > this._ms) continue;
      this._done.add(t.id);
      const before = p.combo.chain;
      popOne(p, t, order, R.payScale);
      // The rainbow's own pops never run the chain away: it grows by `chainAdd` in all.
      const grew = Math.max(0, p.combo.chain - before);
      const keep = Math.min(grew, R.chainAdd - this._added);
      p.combo.chain = before + keep;
      this._added += keep;
      now++;
      this.popped++;
      this._fx.drops(t.x, t.y, 4, { speed: 460, lifeS: 0.6 });
      this._fx.shock(t.x, t.y, 90, 0xffffff, 300);
    }
  }

  update(dtMs: number): void {
    if (this._ms < 0) return;
    this._ms += dtMs;
    const head = sweepK(this._ms) * R.wedges;
    const out = (this._ms - R.sweepMs - R.standMs) / R.fadeMs;
    this._wedges.forEach((img, i) => {
      const age = (head - i) * (R.sweepMs / R.wedges);
      // It leaves the way it came: the first foot goes first.
      const leave = Math.max(0, Math.min(1, out * 1.8 - (i / R.wedges) * 0.8));
      img
        .setVisible(age > 0 && leave < 1)
        .setScale(1, Math.max(0.05, letterPop(age * 1.6)))
        .setAlpha((1 - leave) * 0.94);
    });
    this._feet.forEach((img, i) => {
      const age = this._ms - i * R.sweepMs;
      const gone = Math.max(0, Math.min(1, out * 1.8 - i * 0.8));
      const mid = 1 - WEDGE.depth / 2 / WEDGE.outer;
      img
        .setPosition(this._box.x + (i ? 1 : -1) * this._rx * mid, this._box.y)
        .setScale(BAKED_SCALE * 1.15 * Math.max(0.01, letterPop(age)))
        .setAlpha(1 - gone)
        .setVisible(age > 0 && gone < 1);
    });
    if (this._ms < R.sweepMs) {
      const a = Math.PI * (1 - sweepK(this._ms));
      const x = this._box.x + Math.cos(a) * this._rx * 0.86;
      const y = this._box.y - Math.sin(a) * this._ry * 0.86;
      this._drip -= dtMs;
      if (this._drip <= 0) {
        this._drip = DRIP_EVERY_MS;
        this._fx.drops(x, y, 3, { speed: 420, lifeS: 0.7 });
        this._fx.stars(x, y, 1, { speed: 260, lifeS: 0.7 });
      }
    }
    if (this._ms < R.sweepMs + R.standMs) this._popPassed();
    if (out >= 1) this.stop();
  }

  /** Bells and rush for a start (kept apart so the hold before it is silent). */
  sound(): void {
    momentSound.rainbow(R.notes);
  }

  stop(): void {
    this._ms = -1;
    for (const o of [this._box, ...this._feet]) o.setVisible(false);
  }

  destroy(): void {
    for (const f of this._feet) f.destroy();
    this._box.destroy(true);
  }
}
