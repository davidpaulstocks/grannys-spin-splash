/**
 * Decides when a surprise comes (one seeded clock of open play for the conga and the rainbow, out of
 * phase; never in the opening, the boss, the cage, a level badge, a PICK, the chest, the charge lesson
 * or while the golden creature or its frenzy is about; one at a time), shows the countdown cue before
 * each, copies a creature on the field for it, and turns what happens into coins and fireworks.
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { lightFx } from '../../../systems/lightFx';
import { view } from '../../../utils/view';
import type { Hittable } from '../controls/fire.types';
import { hitPay } from '../hitpay/hitPayRules';
import { playBottom } from '../playArea';
import { finishGold } from '../splashRules';
import type { ScenePieces } from '../sceneHosts';
import { seedOf, type GoldenMoment } from '../golden/goldenRules';
import { Conga } from './Conga';
import { rewardOn } from '../reward/rewardSwitch';
import { CountdownCue } from './CountdownCue';
import { RainbowRain, type GiantSource } from './RainbowRain';
import { pickSource } from './surpriseSource';
import {
  CONGA,
  CONGA_ON,
  COUNTDOWN_ON,
  CUE,
  RAINBOW,
  RAINBOW_ON,
  SURPRISE_SCHEDULE,
} from './surprise.data';
import { warmSurpriseArt, SURPRISE_ART } from './surpriseArt';
import {
  SurpriseClock,
  congaPath,
  leaderPops,
  surpriseAllowed,
  surpriseMustEnd,
  cueFill,
  type SurpriseKind,
} from './surpriseRules';
import { congaBar, congaCheer, congaPop, congaTada, giantPop } from './surpriseSound';
import { bigStarted, mayStart } from '../moments/busyBudget';
import { featUsed } from '../../../systems/funnelFeat';
import { hudLean } from '../hud/hudLeanState';

export class SurpriseDirector {
  readonly clock: SurpriseClock;
  private readonly _cue: CountdownCue | null;
  private _conga: Conga | null = null;
  private _rain: RainbowRain | null = null;
  private _barAt = 0;
  private _bars = 0;
  /** Debug read-outs. */
  congaPops = 0;
  leaderBlown = 0;
  giantsPopped = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _p: () => ScenePieces,
    private readonly _moment: () => Omit<GoldenMoment, 'busy'>,
    private readonly _goldenBusy: () => boolean,
    placeId: string,
  ) {
    warmSurpriseArt(_scene);
    this.clock = new SurpriseClock(seedOf(`surprise-${placeId}`), CONGA_ON, RAINBOW_ON);
    this._cue = COUNTDOWN_ON && !hudLean() && !rewardOn() ? new CountdownCue(_scene) : null;
  }

  get conga(): Conga | null {
    return this._conga;
  }

  get rain(): RainbowRain | null {
    return this._rain;
  }

  /** A special event of ours is alive. */
  get busy(): boolean {
    return !!this._conga || !!this._rain;
  }

  /** What the water can reach of the event alive. */
  hittables(): Hittable[] {
    return [...(this._conga?.hittables() ?? []), ...(this._rain?.hittables() ?? [])];
  }

  update(dt: number): void {
    const m = { ...this._moment(), busy: this.busy || this._goldenBusy() };
    if (this.busy && surpriseMustEnd(m)) this._callOff();
    this._tickEvents(dt);
    const open = surpriseAllowed(m) && mayStart('surprise');
    const due = this.clock.step(dt, open);
    const next = this.clock.next();
    if (this._cue) {
      if (open && next && next.leftMs <= CUE.ms && next.leftMs > 0)
        this._cue.show(next.kind, cueFill(next.leftMs, CUE.ms), dt);
      else if (!open && this._cue.showing) this._cue.hide();
    }
    if (due && !this.start(due)) this.clock.delay(due, SURPRISE_SCHEDULE.retryMs);
  }

  private _tickEvents(dt: number): void {
    const c = this._conga;
    if (c) {
      c.update(dt);
      this._barAt -= dt;
      if (this._barAt <= 0 && this._bars < CONGA.stingerRepeats && c.ms < CONGA.crossMs - 2500) {
        congaBar();
        this._bars++;
        this._barAt = (4 * 60_000) / Math.max(40, audioOrchestra.activeScore().bpm);
      }
      if (c.done) this._finish();
    }
    const r = this._rain;
    if (r) {
      r.update(dt);
      if (r.over) {
        const rr = r;
        this._scene.time.delayedCall(200, () => rr.destroy());
        this._rain = null;
      }
    }
  }

  /** A creature on the field to copy (`rnd`: one at random, else the commonest). */
  private _source(rnd?: () => number): GiantSource | null {
    return pickSource(this._p().field().list, rnd);
  }

  /** Starts `kind` now (debug, or when due); true when it came. */
  start(kind: SurpriseKind): boolean {
    if (this.busy) return false;
    const src = this._source();
    if (!src) return false;
    this._cue?.pop();
    if (kind === 'conga') this._startConga(src);
    else this._startRain();
    bigStarted('surprise');
    this.clock.came(kind);
    return true;
  }

  private _startConga(src: GiantSource): void {
    const r = (): number => this.clock.rnd();
    const size = CONGA.sizeMin + Math.floor(r() * (CONGA.sizeMax - CONGA.sizeMin + 1));
    const h = view.portrait ? CONGA.heightPx[1] : CONGA.heightPx[0];
    const path = congaPath(view.left, view.right, view.top, playBottom(), size, h, r(), r());
    const bpm = audioOrchestra.activeScore().bpm;
    this._conga = new Conga(
      this._scene,
      src.key,
      src.frame,
      size,
      h,
      path,
      bpm,
      (i, x, y) => this._congaPopped(i, x, y, src.gold),
      (x, y) =>
        this._p()
          .fx()
          .confetti(x, y, lightFx() ? 4 : 9),
    );
    this._barAt = 0;
    this._bars = 0;
  }

  private _killPay(gold: number, scale: number, chainFree = false): number {
    const chain = chainFree ? 0 : this._p().combo.chain;
    return Math.round((finishGold(gold, 'plain', chain, 'clean') + hitPay(chain)) * scale);
  }

  private _congaPopped(i: number, x: number, y: number, gold: number): void {
    const p = this._p();
    const fx = p.fx();
    this.congaPops++;
    fx.splash(x, y, 10, 1, 0xff6ba8);
    fx.confetti(x, y, lightFx() ? 6 : 12);
    if (i !== 0) {
      const got = p.hits().pay(this._killPay(gold, 1), x, y);
      fx.float(x, y - 30, `+${got.toLocaleString('en-GB')}`, '#FFC93C');
      congaPop();
      congaCheer();
      return;
    }
    this._leaderBlast(x, y, gold);
  }

  /** The leader popped: the big explosion, then the rest of the line pops one by one. */
  private _leaderBlast(x: number, y: number, gold: number): void {
    const p = this._p();
    const fx = p.fx();
    const light = lightFx();
    this.leaderBlown++;
    const burst = this._scene.add.image(x, y, SURPRISE_ART.burst).setDepth(66).setScale(0.2);
    this._scene.tweens.add({
      targets: burst,
      scale: light ? 2.6 : 3.6,
      alpha: 0,
      angle: 40,
      duration: 900,
      ease: 'Cubic.Out',
      onComplete: () => burst.destroy(),
    });
    fx.ring(x, y, 2.4, 0xffc93c);
    fx.ring(x, y, 1.6, 0xff6ba8);
    fx.ring(x, y, 1.0, 0x7fd9a8);
    fx.ring(x, y, 3.2, 0xf5f2e8);
    fx.confetti(x, y, light ? 16 : 40);
    fx.coins(x, y, light ? 10 : 18);
    fx.kick(true);
    p.state.freezeMs = Math.max(p.state.freezeMs, 90);
    congaTada();
    const c = this._conga;
    const left = c?.dancing() ?? [];
    const rest = left.slice(0, Math.max(0, leaderPops(left.length + 1) - 1));
    const lead = p.hits().pay(this._killPay(gold, CONGA.leaderPayScale), x, y);
    let total = lead;
    rest.forEach((m, k) => {
      this._scene.time.delayedCall((k + 1) * CONGA.chainGapMs, () => {
        const cc = this._conga;
        if (!cc || cc !== c) return;
        const at = cc.dancing().find((d) => d.i === m.i)?.at;
        if (!at) return;
        cc.pop(m.i);
        fx.splash(at.x, at.y, 8, 1, 0xffc93c);
        fx.confetti(at.x, at.y, light ? 5 : 12);
        fx.ring(at.x, at.y, 0.9, 0xfff1a8);
        congaPop();
        total += p.hits().pay(this._killPay(gold, CONGA.leaderPayScale), at.x, at.y);
        if (k === rest.length - 1)
          fx.float(view.centreX, y - 60, `+${total.toLocaleString('en-GB')}`, '#FFC93C', true);
      });
    });
    if (rest.length === 0) fx.float(x, y - 50, `+${lead.toLocaleString('en-GB')}`, '#FFC93C', true);
  }

  private _startRain(): void {
    this._rain = new RainbowRain(
      this._scene,
      () => this._source(() => this.clock.rnd()),
      () => this.clock.rnd(),
      playBottom(),
      (x, y, gold) => this._giantPopped(x, y, gold),
    );
  }

  private _giantPopped(x: number, y: number, gold: number): void {
    const p = this._p();
    const fx = p.fx();
    this.giantsPopped++;
    featUsed('rainbow');
    fx.ring(x, y, 1.5, 0x7fd9a8);
    fx.ring(x, y, 1.0, 0xffc93c);
    fx.confetti(x, y, lightFx() ? 8 : 18);
    const got = p.hits().pay(this._killPay(gold, RAINBOW.payPops, true), x, y, false);
    fx.coins(x, y, lightFx() ? 8 : 14, got);
    fx.float(x, y - 50, `+${got.toLocaleString('en-GB')}`, '#FFC93C', true);
    giantPop();
  }

  private _finish(): void {
    const c = this._conga;
    if (!c) return;
    this._scene.time.delayedCall(700, () => c.destroy());
    this._conga = null;
  }

  /** The stage was taken: the line scatters, the rain stops. */
  private _callOff(): void {
    this._cue?.hide();
    if (this._conga) {
      this._conga.scatter();
      this._finish();
    }
    this._rain?.end();
  }

  destroy(): void {
    this._conga?.destroy();
    this._rain?.destroy();
    this._cue?.destroy();
    this._conga = null;
    this._rain = null;
  }
}
