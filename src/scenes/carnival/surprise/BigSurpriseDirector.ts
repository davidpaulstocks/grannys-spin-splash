/**
 * Decides when a big surprise comes (a few a wave, off the wave's own progress; never in the opening, a
 * boss, a cage, a PICK, the chest or beside the conga, the rainbow or the golden creature), keeps the
 * next one's picture fetched ahead, sends it, and turns what happens to it into coins, chain and a big
 * funny finish. Never takes a heart.
 */

import type Phaser from 'phaser';

import { lightFx } from '../../../systems/lightFx';
import { featUsed } from '../../../systems/funnelFeat';
import { view } from '../../../utils/view';
import { loadPictures } from '../../../utils/onDemandArt';
import type { Hittable } from '../controls/fire.types';
import { hitPay } from '../hitpay/hitPayRules';
import { bigStarted, mayStart } from '../moments/busyBudget';
import { playBottom } from '../playArea';
import type { ScenePieces } from '../sceneHosts';
import { seedOf, type GoldenMoment } from '../golden/goldenRules';
import { warmBigArt } from './bigArt';
import { BigBouncer } from './BigBouncer';
import { BIG_CUE, BIG_EXIT, BIG_PAY } from './bigSurprise.data';
import { rosterFor, type BigEntry } from './bigRoster.data';
import {
  BigClock,
  between,
  bigPay,
  pickEntry,
  shoutFor,
  widthShare,
  type WaveFacts,
} from './bigSurpriseRules';
import { BIG_BLOCK, BIG_BOUNCE } from './bigSurprise.data';
import { bigBoing, bigWhoosh, congaTada } from './surpriseSound';
import { BIG_SLAM } from '../bigslam/bigSlam.data';
import { bigSlamOn, surpriseHits } from '../bigslam/bigSlamRules';
import { hitCapCut } from '../hitcap/hitCapRules';
import { surpriseAllowed, surpriseMustEnd } from './surpriseRules';

const keyOf = (file: string): string => `surp_big_${file}`;
const pathOf = (file: string): string => `sprites/visitors/${file}.webp`;
/** Tries to find a roster picture that loads before giving up for the scene. */
const MAX_LOAD_TRIES = 6;

export class BigSurpriseDirector {
  readonly clock: BigClock;
  private readonly _roster: readonly BigEntry[];
  private _next: BigEntry | null = null;
  private _ready = false;
  private _tries = 0;
  private _last: string | null = null;
  private _cur: BigBouncer | null = null;
  private _destroyed = false;
  /** Debug read-outs. */
  started = 0;
  bursts = 0;
  hitsLanded = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _p: () => ScenePieces,
    private readonly _moment: () => Omit<GoldenMoment, 'busy'>,
    private readonly _facts: () => WaveFacts,
    private readonly _otherBusy: () => boolean,
    placeId: string,
  ) {
    warmBigArt(_scene);
    this._roster = rosterFor(placeId);
    this.clock = new BigClock(seedOf(`big-${placeId}`));
    this._prepare();
  }

  /** One of ours is alive. */
  get busy(): boolean {
    return !!this._cur;
  }

  get current(): BigBouncer | null {
    return this._cur;
  }

  /** What the water can reach. */
  hittables(): Hittable[] {
    return this._cur?.hittables() ?? [];
  }

  /** A blocker is over this point. */
  shadows(x: number, y: number): boolean {
    return this._cur?.shadows(x, y) ?? false;
  }

  /** Picks the next one and fetches its picture, so it is here when it is due. */
  private _prepare(): void {
    if (this._destroyed || this._next || this._tries >= MAX_LOAD_TRIES) return;
    const e = pickEntry(this._roster, () => this.clock.rnd(), this._last);
    if (!e) return;
    this._next = e;
    this._ready = false;
    loadPictures(this._scene, [{ key: keyOf(e.file), path: pathOf(e.file) }], () => {
      if (this._destroyed || this._next !== e) return;
      if (this._scene.textures.exists(keyOf(e.file))) this._ready = true;
      else {
        this._tries++;
        this._last = e.file;
        this._next = null;
        this._prepare();
      }
    });
  }

  update(dt: number): void {
    const cur = this._cur;
    const m = { ...this._moment(), busy: !!cur || this._otherBusy() };
    if (cur && surpriseMustEnd(m)) this._callOff();
    else if (cur) {
      cur.update(dt);
      if (cur.done) this._finish();
    }
    const open = surpriseAllowed(m) && mayStart('surprise');
    if (this.clock.step(dt, open, this._facts())) this.start();
  }

  /** Sends the next one now (debug, or when due); true when it came. */
  start(force?: BigEntry): boolean {
    if (this._cur) return false;
    const e = force ?? (this._ready ? this._next : null);
    if (!e || !this._scene.textures.exists(keyOf(e.file))) return false;
    const r = (): number => this.clock.rnd();
    const dir: 1 | -1 = r() < 0.5 ? 1 : -1;
    const w = view.width * widthShare(e.role, view.portrait, r());
    const top = view.top + view.height * 0.18;
    const track = {
      role: e.role,
      dir,
      half: w * 0.55,
      arena: { left: view.left, right: view.right, top, bottom: playBottom() },
    };
    const hits = bigSlamOn()
      ? surpriseHits(r(), hitCapCut())
      : between(e.role === 'bounce' ? BIG_BOUNCE.hits : BIG_BLOCK.hits, r());
    this._cur = new BigBouncer(this._scene, keyOf(e.file), track, w, hits, {
      onHit: (left, x, y) => this._hit(left, x, y),
      onBurst: (x, y) => this._burst(x, y),
      onLeave: (x, y) =>
        this._p()
          .fx()
          .confetti(x, y, lightFx() ? 3 : 8),
    });
    this._last = e.file;
    if (e === this._next) {
      this._next = null;
      this._ready = false;
    }
    this.started++;
    this.clock.came();
    bigStarted('surprise');
    bigWhoosh();
    this._p()
      .fx()
      .float(
        view.centreX,
        view.top + view.height * 0.3,
        shoutFor(e, BIG_CUE.words, BIG_CUE.blockWords, r()),
        '#FFC93C',
        true,
      );
    this._prepare();
    return true;
  }

  /** The average gold of the creatures on the field (what a plain pop is worth here). */
  private _baseGold(): number {
    const live = this._p()
      .field()
      .list.filter((t) => t.state === 'live' && !t.isBoss && t.def.gold > 0);
    if (live.length === 0) return BIG_PAY.fallbackGold;
    return live.reduce((a, t) => a + t.def.gold, 0) / live.length;
  }

  private _hit(_left: number, x: number, y: number): void {
    const p = this._p();
    const fx = p.fx();
    this.hitsLanded++;
    const chain = p.combo.hit(this._scene.time.now);
    const got = p.hits().pay(bigPay(this._baseGold(), BIG_PAY.perHitPops) + hitPay(chain), x, y);
    fx.splash(x, y, lightFx() ? 6 : 12, 1.2, 0xff6ba8);
    fx.ring(x, y, 1.2, 0xffc93c);
    fx.float(x, y - 40, `+${got.toLocaleString('en-GB')}`, '#FFC93C');
    bigBoing();
  }

  private _burst(x: number, y: number): void {
    const p = this._p();
    const fx = p.fx();
    const light = lightFx();
    this.bursts++;
    featUsed('bounce');
    for (let i = 0; i < BIG_PAY.burstChain; i++) p.combo.hit(this._scene.time.now);
    const got = p
      .hits()
      .pay(bigPay(this._baseGold(), BIG_PAY.burstPops) + hitPay(p.combo.chain), x, y);
    fx.ring(x, y, 2.4, 0xffc93c);
    fx.ring(x, y, 1.6, 0xff6ba8);
    fx.ring(x, y, 3.2, 0xf5f2e8);
    fx.confetti(x, y, light ? 16 : 40);
    fx.coins(x, y, light ? 10 : 18, got);
    fx.coinRain(light || view.portrait ? Math.ceil(BIG_PAY.rain / 2) : BIG_PAY.rain);
    fx.float(view.centreX, y - 70, `+${got.toLocaleString('en-GB')}`, '#FFC93C', true);
    fx.kick(true);
    p.state.freezeMs = Math.max(
      p.state.freezeMs,
      bigSlamOn() ? BIG_SLAM.freezeMs : BIG_EXIT.freezeMs,
    );
    if (bigSlamOn()) {
      fx.kick(true);
      bigWhoosh();
    }
    congaTada();
  }

  private _finish(): void {
    const c = this._cur;
    if (!c) return;
    this._cur = null;
    this.clock.ended();
    this._scene.time.delayedCall(100, () => c.destroy());
  }

  /** The stage was taken: it is gone at once. */
  private _callOff(): void {
    this._cur?.scatter();
    this._finish();
  }

  destroy(): void {
    this._destroyed = true;
    this._cur?.destroy();
    this._cur = null;
  }
}
