/**
 * Decides when a golden creature comes (a seeded clock of open play: never in the opening, the boss, the
 * cage, a level badge, a PICK, the chest or the charge lesson; one at a time), which creature it copies
 * (one on the field now), what popping it does (gold, coins, GOLDEN FRENZY) and what an escape leaves (a
 * trail of coins). Everything runs on the scene's update.
 */

import type Phaser from 'phaser';

import { view } from '../../../utils/view';
import { stillOf, toGild } from '../../../r3d/creatures/portraits/stillSeam';
import type { Hittable } from '../controls/fire.types';
import { hitPay } from '../hitpay/hitPayRules';
import { playBottom } from '../playArea';
import { finishGold } from '../splashRules';
import type { ScenePieces } from '../sceneHosts';
import { goldenCopy, warmGoldenArt } from './goldenArt';
import { loadGoldenPictures, paintedGoldenFor } from './goldenPictures';
import { GoldenCreature } from './GoldenCreature';
import { GoldenFrenzy } from './GoldenFrenzy';
import { GOLDEN_PAINTED_FETCH_MS, GOLDEN_PAY, GOLDEN_SCHEDULE } from './golden.data';
import {
  GoldenClock,
  frenzyMustEnd,
  goldenAllowed,
  seedOf,
  swoopPath,
  type GoldenMoment,
} from './goldenRules';
import { goldenPopSound } from './goldenSound';
import { bigStarted, mayStart } from '../moments/busyBudget';
import { featUsed } from '../../../systems/funnelFeat';

/** How far ahead of a golden creature the lock-on aims, ms (its flight is fast; the bomb homes the rest). */
const AIM_AHEAD_MS = 260;

export class GoldenDirector {
  private readonly _clock: GoldenClock;
  private readonly _frenzy: GoldenFrenzy;
  private _live: GoldenCreature | null = null;
  private _retry = 0;
  /** The copied creature's own gold (what an escape's trail is worth). */
  private _goldOf = 0;
  /** Popped / escaped this scene (debug read-out). */
  popped = 0;
  escaped = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _p: () => ScenePieces,
    private readonly _moment: () => Omit<GoldenMoment, 'busy'>,
    placeId: string,
  ) {
    warmGoldenArt(_scene);
    this._clock = new GoldenClock(seedOf(placeId));
    this._frenzy = new GoldenFrenzy(_scene, _p);
    _scene.time.delayedCall(GOLDEN_PAINTED_FETCH_MS, () => loadGoldenPictures(_scene));
  }

  /** The golden creature in flight, or null. */
  get live(): GoldenCreature | null {
    return this._live;
  }

  get frenzy(): GoldenFrenzy {
    return this._frenzy;
  }

  get clock(): GoldenClock {
    return this._clock;
  }

  /** What the water can reach of it. */
  hittables(): Hittable[] {
    return this._live && this._live.inPlay ? [this._live.hit] : [];
  }

  /** The lock-on's view of it (aimed a little ahead, a prize the aim prefers). */
  assist(): { id: number; x: number; y: number; r: number } | null {
    const g = this._live;
    if (!g || !g.inPlay) return null;
    const a = g.ahead(AIM_AHEAD_MS);
    return { id: g.hit.id, x: a.x, y: a.y, r: g.hit.r };
  }

  /** A throw was made at (ax, ay). */
  thrown(ax: number, ay: number): void {
    if (this._frenzy.active) this._frenzy.throwAt(ax, ay);
  }

  update(dt: number): void {
    const m = { ...this._moment(), busy: !!this._live || this._frenzy.active };
    if (this._frenzy.active && frenzyMustEnd(m)) this._frenzy.end(true);
    this._frenzy.update(dt);
    if (this._live) {
      if (this._live.update(dt)) this._escape(this._live);
      if (this._live?.gone) this._drop();
    }
    if (!this._clock.step(dt, goldenAllowed(m) && mayStart('golden'))) return;
    this._retry -= dt;
    if (this._retry > 0) return;
    if (!this.spawn()) this._retry = GOLDEN_SCHEDULE.retryMs;
    else bigStarted('golden');
  }

  /** Sends one now (when a creature on the field can be copied); true when it came. */
  spawn(): boolean {
    if (this._live) return false;
    const p = this._p();
    const src = p
      .field()
      .list.filter(
        (t) => t.state === 'live' && !t.isBoss && t.def.kind !== 'singer' && t.image.visible,
      );
    if (src.length === 0) return false;
    const pick = src[Math.floor(this._clock.next() * src.length) % src.length];
    const own = pick ? toGild(stillOf(pick, 'still')) : null;
    const key = pick
      ? ((own && goldenCopy(this._scene, own.key, own.frame)) ??
        paintedGoldenFor(this._scene, pick.image.texture.key) ??
        goldenCopy(this._scene, pick.image.texture.key, pick.image.frame.name))
      : null;
    if (!pick || !key) return false;
    const path = swoopPath(
      view.left,
      view.right,
      view.top,
      playBottom(),
      this._clock.next(),
      this._clock.next(),
      this._clock.next(),
    );
    const gold = pick.def.gold;
    this._live = new GoldenCreature(
      this._scene,
      key,
      path,
      () => this._clock.next(),
      (x, y) => this._popped(x, y, gold),
    );
    this._goldOf = gold;
    this._clock.came();
    return true;
  }

  private _popped(x: number, y: number, gold: number): void {
    const p = this._p();
    this.popped++;
    featUsed('golden');
    const fx = p.fx();
    fx.ring(x, y, 1.6, 0xffc93c);
    fx.ring(x, y, 1.0, 0xfff1a8);
    fx.splash(x, y, 18, 1.4, 0xffc93c);
    fx.confetti(x, y, 22);
    fx.coins(x, y, 14);
    fx.kick(true);
    p.state.freezeMs = Math.max(p.state.freezeMs, 70);
    // Worth `pop` bullseye kills of the creature it copied, on the chain held now.
    const chain = p.combo.chain;
    const kill = finishGold(Math.max(1, gold), 'plain', chain, 'bullseye') + hitPay(chain);
    const got = p.hits().pay(kill * GOLDEN_PAY.pop, x, y, false);
    fx.float(x, y - 40, `+${got.toLocaleString('en-GB')}`, '#FFC93C', true);
    goldenPopSound();
    this._frenzy.start();
  }

  private _escape(g: GoldenCreature): void {
    this.escaped++;
    const p = this._p();
    const chain = p.combo.chain;
    const kill = finishGold(Math.max(1, this._goldOf), 'plain', chain, 'clean') + hitPay(chain);
    const each = Math.max(1, Math.round((kill * GOLDEN_PAY.escape) / GOLDEN_PAY.escapeDrops));
    g.escapeDrops(GOLDEN_PAY.escapeDrops).forEach((pt, i) => {
      this._scene.time.delayedCall(i * 90, () => {
        const x = Math.max(view.left + 30, Math.min(view.right - 30, pt.x));
        p.hits().pay(each, x, pt.y);
      });
    });
    g.leave();
    this._clock.frenzyOver();
  }

  private _drop(): void {
    const g = this._live;
    if (!g) return;
    this._scene.time.delayedCall(900, () => g.destroy());
    this._live = null;
  }

  destroy(): void {
    this._live?.destroy();
    this._live = null;
    this._frenzy.destroy();
  }
}
