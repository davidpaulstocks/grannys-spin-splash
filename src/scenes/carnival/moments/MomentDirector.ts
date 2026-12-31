/**
 * Decides when each of the Garden's big moments plays, from what the scene shows: the first pop, the
 * chain's callouts, the rainbow a long chain earns, a padlock breaking, the chest runner (the villain's
 * landing and fall and the singer freed are `FinaleMoments.ts`). It owns the pictures; the rules are in `momentRules.ts`.
 */

import { ONE_FX, ONE_RAINBOW } from '../onebomb/onebomb.data';
import { afterBlow } from '../hitfeel/hitState';
import { oneBombNow, oneFew, oneOr } from '../onebomb/onebombRules';
import type Phaser from 'phaser';

import { lightFx } from '../../../systems/lightFx';
import { COLOUR } from '../../../utils/colour';
import { loadPictures } from '../../../utils/onDemandArt';
import { view } from '../../../utils/view';
import type { Hittable } from '../controls/fire.types';
import { calmNow, fewer, pick } from '../calm/calmRules';
import { CALM_FX, CALM_WAVES } from '../calm/calm.data';
import { bigStarted, busyNow, mayStart } from './busyBudget';
import { zoomKick } from '../feel/zoomKick';
import { goldenKey } from '../golden/goldenPictures';
import { goldenAllowed, type GoldenMoment } from '../golden/goldenRules';
import { badgeBlock } from '../level/levelBadgeGate';
import { padlockReady } from '../goal/padlockPictures';
import { PURSE_ART } from '../purse/purseArt.data';
import { padlocksOn, rewardOn } from '../reward/rewardSwitch';
import type { ScenePieces } from '../sceneHosts';
import { CallWord } from './CallWord';
import { ChestRunner } from './ChestRunner';
import { runnerKey } from '../cast2/goldenRunner';
import { FinaleMoments } from './FinaleMoments';
import { LockMoment } from './LockMoment';
import { MomentFx } from './MomentFx';
import { CalloutLadder, RainbowMeter } from './momentRules';
import { momentSound } from './momentSound';
import {
  CALLOUT,
  FIRST_POP,
  MOMENT_PARTS as ON,
  RAINBOW_SPLASH,
  RUNNER,
  type Callout,
} from './moments.data';
import { RainbowSplash } from './RainbowSplash';

/** The first pop is the page's, not each scene's. */
let firstPopDone = false;

export class MomentDirector {
  readonly fx: MomentFx;
  private readonly _word: CallWord;
  private readonly _rainbow: RainbowSplash;
  private readonly _lock: LockMoment;
  private readonly _finale: FinaleMoments;
  private readonly _ladder = new CalloutLadder();
  private readonly _meter = new RainbowMeter();
  private _runner: ChestRunner | null = null;
  private _pending: { c: Callout; ms: number } | null = null;
  private _sinceWord = Infinity;
  private _last = { x: view.centreX, y: view.centreY };
  private _broken = 0;
  private _runnerIn = -1;
  private _openMs = 0;
  /** What has played (debug and the film's log). */
  readonly played: Record<string, number> = {};

  constructor(
    scene: Phaser.Scene,
    private readonly _p: () => ScenePieces,
    private readonly _moment: () => Omit<GoldenMoment, 'busy'> & {
      freed: boolean;
      ending: boolean;
      lockSoon: boolean;
    },
  ) {
    this.fx = new MomentFx(scene);
    this._word = new CallWord(scene);
    this._rainbow = new RainbowSplash(_p, this.fx, scene);
    this._lock = new LockMoment(_p, this.fx, scene);
    this._finale = new FinaleMoments(this.fx, (what) => this._note(what));
    scene.time.delayedCall(2_500, () =>
      loadPictures(
        scene,
        [
          { key: goldenKey('dust_bunny'), path: 'sprites/golden/dust_bunny.webp' },
          PURSE_ART.chest1,
          PURSE_ART.chest3,
        ],
        () => undefined,
      ),
    );
  }

  private _note(what: string): void {
    this.played[what] = (this.played[what] ?? 0) + 1;
  }

  /** For the log and the dev console. */
  state(): object {
    return {
      ...this.played,
      runner: this._runner?.stage ?? null,
      at: this._runner?.inPlay ? [this._runner.hit.x, this._runner.hit.y] : null,
      word: this._word.showing,
      bits: this.fx.flying,
      popped: this._rainbow.popped,
    };
  }

  hittables(): Hittable[] {
    return this._runner?.inPlay ? [this._runner.hit] : [];
  }

  pop(x: number, y: number): void {
    this._last = { x, y };
    // At the screen's very edge nobody would see it: the next one, then.
    const seen = x > view.left + FIRST_POP.edgePx && x < view.right - FIRST_POP.edgePx;
    if (!ON.firstPop || firstPopDone || !seen) return;
    firstPopDone = true;
    this._note('firstPop');
    bigStarted('pop');
    const F = FIRST_POP;
    const light = lightFx();
    const p = this._p();
    p.state.slowMs = Math.max(p.state.slowMs, oneOr<number>(F.slowMs, 0));
    zoomKick(p.scene, x, y, { zoom: F.zoom, lean: F.lean, inMs: F.inMs, outMs: F.outMs });
    // One bomb a throw: its own splash is the hit, with a few stars and the bells for the first.
    if (!oneBombNow()) {
      this.fx.shock(x, y, view.width * 0.42, COLOUR.waterBlue, 460);
      this.fx.shock(x, y, view.width * 0.26, COLOUR.cloud, 340, 50);
      this.fx.drops(x, y, light ? F.drops / 2 : F.drops, { speed: 820, size: 1.2 });
    }
    const stars = oneFew(light ? 4 : F.stars, ONE_FX.firstPop);
    afterBlow(p.fx(), () => this.fx.stars(x, y, stars, { speed: 640 }));
    momentSound.firstPop();
    momentSound.bells(F.notes, F.gain);
  }

  chain(n: number): void {
    const c = this._ladder.reach(n);
    if (c && ON.callouts) this._pending = { c, ms: 0 };
  }

  /** Sends the chest runner now (debug, or when due); true when it came. */
  sendRunner(): boolean {
    const p = this._p();
    const tex = p.scene.textures;
    if (
      this._runner ||
      !tex.exists(runnerKey(p.scene, p.placeId, 'bunny')) ||
      !tex.exists(PURSE_ART.chest1.key)
    )
      return false;
    const seen = p.field().list.find((t) => !t.isBoss && t.def.kind !== 'singer');
    const gold = Math.max(8, seen?.def.gold ?? 0);
    // It enters on the side away from the corner cage's story the first time.
    const fromLeft = (this.played.runner ?? 0) % 2 === 1;
    this._runner = new ChestRunner(this._p, this.fx, gold, fromLeft);
    this._note('runner');
    bigStarted('runner');
    this._openMs = 0;
    return true;
  }

  /** The rainbow now (debug, or when earned). */
  startRainbow(): void {
    this._meter.fired(this._p().combo.chain);
    this._note('rainbow');
    bigStarted('rainbow');
    const s = this._p().state;
    if (!lightFx()) s.freezeMs = Math.max(s.freezeMs, RAINBOW_SPLASH.holdMs);
    this._rainbow.sound();
    this._rainbow.start();
  }

  update(dt: number): void {
    const p = this._p();
    const m = this._moment();
    if (m.lockSoon) busyNow().lockSoon = true;
    const busy = !!this._runner || this._rainbow.active || this._lock.active;
    const open = goldenAllowed({ ...m, busy: false });
    if (open) this._openMs += dt;
    this._meter.step(open ? dt : 0, p.combo.chain);
    this._words(dt);
    // A child on a roll in the very first wave gets one too.
    const early = p.combo.chain >= oneOr<number>(RAINBOW_SPLASH.openingAt, ONE_RAINBOW.opening);
    const bow = open || (goldenAllowed({ ...m, opening: false, busy: false }) && early);
    if (ON.rainbow && bow && !busy && this._meter.due(p.combo.chain) && mayStart('rainbow'))
      if (this._rainbow.crowd() >= pick(RAINBOW_SPLASH.crowd, CALM_WAVES.rainbowCrowd))
        this.startRainbow();
    if (padlocksOn()) this._padlock(p);
    this._runnerStep(dt, m, open && !busy);
    // The chain's own big "x2" and a freed friend take the middle: one word at a time.
    if (m.freed || badgeBlock(p.scene) === 'stamp') this._word.hide();
    this._finale.update(dt, p, m.freed);
    this._rainbow.update(dt);
    this._lock.update(dt);
    this._word.update(dt);
    this.fx.update(dt);
  }

  private _words(dt: number): void {
    this._sinceWord += dt;
    const w = this._pending;
    if (!w) return;
    w.ms += dt;
    const boss = this._p().boss();
    const blocked =
      this._word.showing ||
      this._sinceWord < CALLOUT.gapMs ||
      !mayStart('word') ||
      badgeBlock(this._p().scene) !== null ||
      (boss !== null && boss.state !== 'fight');
    if (blocked) {
      if (w.ms > CALLOUT.waitMs) this._pending = null;
      return;
    }
    this._pending = null;
    this._sinceWord = 0;
    this._note('word');
    bigStarted('word');
    const { x, y } = this._last;
    this._word.show(w.c.word, x, y, rewardOn() ? Math.min(1, w.c.size) : w.c.size, w.c.colours);
    const stars = fewer(w.c.stars, CALM_FX.confetti);
    this.fx.stars(x, y - CALLOUT.liftPx, lightFx() ? Math.ceil(stars / 2) : stars, {
      speed: 560,
    });
    momentSound.bells(w.c.notes, 0.24);
  }

  private _padlock(p: ScenePieces): void {
    const arc = p.arc();
    const n = arc?.broken ?? 0;
    if (n < this._broken) this._broken = n;
    if (!arc || n <= this._broken) return;
    this._broken = n;
    // The last one is the finale's own burst, in the middle of the stage already.
    if (n >= 3 || p.cage()?.active) return;
    if (ON.padlock && padlockReady(p.scene)) {
      const c = arc.cageCentre();
      this._note('padlock');
      this._word.hide();
      this._lock.start(c.x, c.y);
    }
    if (n === 1 && !calmNow()) this._runnerIn = RUNNER.afterLockMs;
  }

  private _runnerStep(
    dt: number,
    m: Omit<GoldenMoment, 'busy'> & { ending: boolean },
    open: boolean,
  ): void {
    const wanted = m.boss || m.cage || m.ending;
    if (this._runner) {
      this._runner.update(dt, wanted);
      if (this._runner.gone) {
        this._runner.destroy();
        this._runner = null;
      }
    }
    // No chest before the killing blow.
    if (!ON.runner || rewardOn() || this._runner) return;
    if (this._runnerIn >= 0) {
      this._runnerIn -= dt;
      // The first one fills the empty wall after the first padlock, opening or not.
      if (this._runnerIn < 0 && !wanted) this.sendRunner();
      return;
    }
    if (!mayStart('runner')) return;
    if (open && !wanted && this._openMs >= RUNNER.gapMs && !this.sendRunner())
      this._openMs = RUNNER.gapMs - RUNNER.retryMs;
  }

  destroy(): void {
    this._runner?.destroy();
    this._word.destroy();
    this._rainbow.destroy();
    this._lock.destroy();
    this.fx.destroy();
  }
}
