/**
 * The wheel of a win, from its swing up to its landing (docs/WIN_AND_WHEEL_PLAN_2026-12-31.md, beats B to
 * D): it puts `SpinRun` on the screen (the big wheel or the lite one, the knob, the pointer's halo, the
 * streak's stars) and tells the sound, the buzz and the reveal through `rewardSeam`. When nothing takes the
 * reveal it opens again for the flight there was before (`open`). The result was chosen long before.
 */

import type Phaser from 'phaser';

import { lightFx } from '../../../../systems/lightFx';
import type { WheelNext } from '../../../../types/save';
import { buzzCharge } from '../../feel/buzz';
import { CHARGE } from '../../reward/reward.data';
import { RewardClock } from '../../reward/rewardClock';
import { hurriedWheelUpAt, liteFor, timesFor, type RewardMode } from '../../reward/rewardRules';
import { currentWin, rewardSeam, startReveal } from '../../reward/rewardSeam';
import { CARD_SWELL, cardPos, type Screen } from '../upliftRules';
import { WheelDeck, type DeckLike } from '../WheelDeck';
import type { WheelHooks } from '../WheelCard';
import { sessionStreak } from '../wheelState';
import { finishFor } from './finishRules';
import { LiteWheel } from './LiteWheel';
import { PegCoins } from './PegCoins';
import { inviteK } from './pullRules';
import { PointerGlow } from './PointerGlow';
import { payPull } from './powerPay';
import { loudnessFor } from './powerRules';
import { ARRIVE, PEG_BUZZ, PULL, SPIN } from './spin.data';
import { SpinPull } from './SpinPull';
import { SpinRun } from './SpinRun';
import { StreakStars } from './StreakStars';
import { WheelGauge } from './WheelGauge';

const STREAK = 3;
/** Where in its stroke the hand rests while it rides the knob the wheel pulls itself. */
const HAND_RIDES = 0.12;
const DROP_MS = 240;
const SINK_MS = 340;

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/** Up past its place by `over` of the way, and back. */
export function swingUp(k: number, over: number): number {
  const x = clamp01(k);
  if (x < 0.6) return (1 + over) * Math.sin((x / 0.6) * (Math.PI / 2));
  const q = (x - 0.6) / 0.4;
  return 1 + over * (1 - q * q * (3 - 2 * q));
}

const reducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);

/** When the wheel is up, for one whose swing starts at `at` on the clock: the timeline's own time, or a little later than a press that hurried the win. */
export function wheelUpFor(at: number, first: boolean, afterWin: boolean): number {
  const t = timesFor(first);
  if (!afterWin) return at + (t.wheelUpMs - t.wheelFromMs);
  const due = at < t.wheelFromMs - 60 ? hurriedWheelUpAt(at, first) : t.wheelUpMs;
  return Math.min(at + ARRIVE.mostMs, Math.max(at + ARRIVE.leastMs, due));
}

export class EarnedSpin {
  readonly deck: DeckLike;
  readonly root: Phaser.GameObjects.Container;
  readonly first: boolean;
  readonly mode: RewardMode;
  /** The wheel has landed and nothing took the reveal: the flight there was before plays. */
  open = false;
  /** The reveal has it. */
  revealing = false;
  /** The next world should begin. */
  over = false;
  run: SpinRun | null = null;
  private readonly _clock: RewardClock;
  private readonly _pull: SpinPull;
  private readonly _glow: PointerGlow;
  private readonly _stars: StreakStars;
  private readonly _gauge: WheelGauge;
  private readonly _coins: PegCoins;
  private readonly _winner: number;
  private readonly _height: number;
  private _ticks = 0;
  private _buzzedAt = -1e9;
  private _hushed = false;
  private _landAt = 0;
  private _upMs = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    screen: Screen,
    private readonly _choice: WheelNext,
    private readonly _fromId: string,
    private readonly _hooks: WheelHooks,
    private readonly _depth: number,
  ) {
    const win = currentWin();
    this.first = win?.first ?? _choice.spin === 0;
    this._clock = win?.clock ?? new RewardClock();
    this.mode = liteFor(_scene.game.loop.actualFps, lightFx(), reducedMotion());
    this._winner = Math.max(
      0,
      _choice.ring.findIndex((s) => s.id === _choice.id),
    );
    this._height = screen.bottom - screen.top;
    const streak = Math.min(STREAK, sessionStreak());
    const gold = _choice.gold && streak >= STREAK;
    this.deck = this.mode.lite
      ? new LiteWheel(_scene, screen, _choice)
      : new WheelDeck(_scene, screen, _choice, () => undefined, { earned: true, goldRim: gold });
    const l = this.deck.layout;
    this._glow = new PointerGlow(
      _scene,
      l,
      this.mode.confetti ? Math.min(12, this.mode.particles) : 0,
    );
    this.deck.root.addAt(this._glow.root, this.deck.root.getIndex(this.deck.pointer));
    this._pull = new SpinPull(_scene, screen, {
      press: () => this._press(),
      drag: (px) => this.run?.drag(px),
      release: () => {
        if (this.run?.release()) this._released();
      },
    });
    const at = this._pull.starsAt(l);
    this._stars = new StreakStars(_scene, at.x, at.y, streak);
    const { lite, reduced } = this.mode;
    const hub = { x: l.cx, y: Math.min(lite ? l.cy - l.rc : l.cy, screen.bottom - 40) };
    this._gauge = new WheelGauge(_scene, screen, l, hub, this.mode);
    const peg = { x: l.cx, y: l.busY + l.busSize / 2 };
    this._coins = new PegCoins(_scene, screen, peg, lite, !reduced);
    const parts = [this.deck, this._stars, this._pull, this._gauge, this._coins];
    this.root = _scene.add.container(
      0,
      0,
      parts.map((p) => p.root),
    );
  }

  /** How far the backdrop has wiped up, 0 to 1. */
  get wipe(): number {
    const k = clamp01((this.run?.arriveK ?? 0) / 0.6);
    return 1 - (1 - k) * (1 - k);
  }

  /** The wheel's angle as it landed. */
  get angle(): number {
    return this.run?.plan?.to ?? 0;
  }

  /** One frame. */
  step(): void {
    const ms = this._clock.tick();
    const run = (this.run ??= this._begin(ms));
    if (this.revealing) return this._sink(ms);
    if (run.step(ms)) this._released();
    // A first win's untouched wheel shows what the pull is for, so it is heard as one.
    const shows = this.first && run.byItself && !run.plan;
    if (run.pulling || shows) {
      rewardSeam.sound?.pull(run.drawn);
      if (this.mode.buzz) buzzCharge(run.drawn);
    }
    const spinning = run.beat === 'spin' || run.beat === 'landed';
    if (run.ticks > this._ticks) this._tick(run, ms, spinning);
    this._ticks = run.ticks;
    this._hush(run, ms);
    this.deck.warm(spinning ? 1 : 4);
    this.deck.update(run.angle, run.settleK, spinning ? 'spin' : 'idle', 0, ms, run.speed);
    this._glow.update(ms);
    this.root.setY(
      (1 - swingUp(run.arriveK, this.mode.reduced ? 0 : ARRIVE.overshoot)) *
        this._height *
        ARRIVE.from,
    );
    this._coins.update(ms);
    const hand = this._hand(run, ms);
    this._gauge.update(ms, Math.max(run.drawn, inviteK(hand)));
    this._pull.update({
      shown: spinning ? 1 - clamp01((ms - run.spunAt - 60) / DROP_MS) : 1,
      drawn: run.drawn,
      pulling: run.pulling,
      readyLeft: run.readyLeft,
      hand,
    });
    if (run.beat === 'landed') this._land(ms);
  }

  /** The hand's stroke while the wheel waits for a pull: over and over, and riding the knob as the wheel pulls itself. */
  private _hand(run: SpinRun, ms: number): number | null {
    if (run.beat !== 'ready' || run.pulling) return null;
    if (run.byItself || this.mode.reduced) return HAND_RIDES;
    return ((ms - this._upMs) / PULL.invite.strokeMs) % 1;
  }

  private _begin(ms: number): SpinRun {
    const { ring, spin, gold } = this._choice;
    const afterWin = currentWin()?.clock === this._clock;
    this._upMs = wheelUpFor(ms, this.first, afterWin);
    if (afterWin) rewardSeam.sound?.landing(4);
    return new SpinRun({
      n: ring.length,
      winner: this._winner,
      finish: finishFor(spin, gold, this.first),
      first: this.first,
      reduced: this.mode.reduced,
      startMs: ms,
      upMs: this._upMs,
    });
  }

  private _press(): void {
    const act = this.run?.press();
    if (!this.run || act !== 'landWheel') return;
    rewardSeam.sound?.tickPlan(this.run.pegs, loudnessFor(this.run.charge));
    this._coins.hurry(this.run.spunAt);
  }

  private _released(): void {
    const run = this.run;
    if (!run) return;
    this._ticks = 0;
    // Banked first: whatever happens to the show, the pull is paid.
    this._coins.release(run, payPull(this._scene, run.charge));
    this._gauge.release(run.spunAt, run.charge);
    rewardSeam.sound?.release(run.charge);
    rewardSeam.sound?.tickPlan(run.pegs, loudnessFor(run.charge));
    if (!rewardSeam.sound) this._hooks.fly?.(CHARGE.tapMs * 2);
    if (this.mode.buzz) rewardSeam.buzz?.release();
  }

  private _tick(run: SpinRun, ms: number, spinning: boolean): void {
    this._glow.tick(ms, spinning && (run.look?.sparks ?? false));
    if (!spinning) return rewardSeam.sound?.idle?.();
    // Each peg is a note; the band's own chime where no tick ladder is built.
    if (!rewardSeam.sound) this._hooks.tick(run.ticks);
    if (!this.mode.buzz || run.pegs.length - run.ticks >= PEG_BUZZ.last) return;
    if (ms - this._buzzedAt < PEG_BUZZ.gapMs) return;
    this._buzzedAt = ms;
    rewardSeam.buzz?.peg();
  }

  /** The held breath's silence, once. */
  private _hush(run: SpinRun, ms: number): void {
    const q = run.plan;
    if (this._hushed || q?.finish !== 'breath' || ms < run.spunAt + q.ms - SPIN.breath.leftMs)
      return;
    this._hushed = true;
    rewardSeam.sound?.hush(SPIN.breath.creepMs);
  }

  private _land(ms: number): void {
    const { id, gold, ring } = this._choice;
    this._landAt = ms;
    this._pull.quiet();
    if (rewardSeam.sound) rewardSeam.sound.land(id, gold);
    else this._hooks.land(gold);
    if (this.mode.buzz) rewardSeam.buzz?.land();
    const l = this.deck.layout;
    const at = cardPos(this._winner, ring.length, this.angle, l);
    this.revealing = startReveal(
      {
        scene: this._scene,
        choice: this._choice,
        fromId: this._fromId,
        first: this.first,
        launch: false,
        mode: this.mode,
        card: {
          x: at.x,
          y: at.y - (l.plateH / 2) * CARD_SWELL,
          w: l.cardW * CARD_SWELL,
          h: l.cardH * CARD_SWELL,
        },
        depth: this._depth,
      },
      () => (this.over = true),
    );
    if (this.revealing) this.deck.handOver();
    else this.open = true;
  }

  /** The wheel sinks away under the reveal. */
  private _sink(ms: number): void {
    const k = clamp01((ms - this._landAt) / SINK_MS);
    this.root.setY(k * k * this._height * 0.8).setAlpha(1 - k);
  }

  /** The old flight has begun: what the wheel does not take with it goes. */
  leave(): void {
    this._stars.root.setVisible(false);
    this._coins.root.setVisible(false);
  }

  destroy(): void {
    this._pull.destroy();
    this.deck.destroy();
    this.root.destroy();
  }
}
