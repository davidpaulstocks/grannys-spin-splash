/**
 * Plays the three gestures (gestures.ts) in the Show: tells the water how much of its fill each
 * musician takes, turns a press that lands on the beat into a PERFECT (double boost, a gold star
 * burst, a combo that pays), turns the aim crossing a swept instrument into speed, and remembers
 * which gestures the player has performed so the hint hand can stop teaching them.
 */

import Phaser from 'phaser';

import { audioOrchestra } from '../../audio/AudioOrchestra';
import { resolveScore } from '../../audio/scores';
import { clockBeatPhase } from '../game/lightShowRules';
import { MAX_SPINNER_SPEED } from '../../entities/spinner/spinner.data';
import type { Spinner } from '../../entities/spinner/Spinner';
import { SpinnerState } from '../../entities/spinner/spinner.types';
import { spawnSparks } from '../../entities/waterParticle/splashVFX';
import type { WorldDef } from '../../entities/world/world.types';
import { saveManager } from '../../systems/SaveManager';
import { drawStarIcon } from '../../ui/icons';
import { BAKED_SCALE, bakeGraphics } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { EASE } from '../../utils/tween';
import { ArrivalTracker } from './ArrivalTracker';
import { ComboBadge } from './ComboBadge';
import {
  PERFECT_WETNESS,
  TAP_NEAR_MARGIN,
  TAUGHT_TAPS,
  blastFill,
  comboExpired,
  gesturesFor,
  isPerfect,
  perfectCoins,
  streamFill,
  type Gesture,
} from './gestures';
import type { ShowPay } from './ShowPay';
import type { StrikeFx } from './StrikeFx';
import { SweepTracker } from './SweepTracker';
import { TapTeaching } from './tapTeaching';
import { showLayout } from './showLayout';
import { fullBand } from './showRules';

const MS_PER_MINUTE = 60_000;
/** The PERFECT star burst: its radius, and how big it grows, how long it lasts. */
const STAR = {
  key: 'show-perfect-star',
  radius: 22,
  growth: 2.1,
  ms: 420,
  lift: 26,
  depth: 60,
} as const;
const STAR_OUTLINE = 4;

export interface ShowGesturesDeps {
  readonly scene: Phaser.Scene;
  readonly world: WorldDef;
  readonly spinners: () => readonly Spinner[];
  /** Where the player's hand is, or null before the pointer has moved. */
  readonly hand: () => { readonly x: number; readonly y: number } | null;
  readonly pay: ShowPay;
  /** Raises the wetness by this much. */
  readonly nudgeWetness: (amount: number) => void;
  /** The act being played, 0-based. */
  readonly act: () => number;
  /** Strikes this instrument as a tap blast would (an arrival of the aim). */
  readonly strike: (spinner: Spinner) => void;
  /** The jump and burst a strike makes. */
  readonly fx: StrikeFx;
}

export class ShowGestures {
  /** The gesture of each seat of the whole band, in seat order. */
  readonly seats: readonly Gesture[];
  /** The instrument of each seat, for the dev tools. */
  readonly instruments: readonly string[];
  private readonly _bpm: number;
  private readonly _tracker = new SweepTracker();
  private readonly _arrivals = new ArrivalTracker();
  /** When the tap hint is due: counts the player's real taps. */
  readonly teaching: TapTeaching;
  private _lastAct: number;
  private readonly _badge: ComboBadge;
  private readonly _done: Set<string>;
  private _combo = 0;
  private _lastPerfectAt = -Infinity;
  private _startedAt = 0;
  private _lastBlastPerfect = false;

  constructor(private readonly _d: ShowGesturesDeps) {
    const score = resolveScore(_d.world.id);
    this._bpm = score.bpm;
    this.seats = gesturesFor(score, Math.max(fullBand(_d.world), score.lineup.length));
    this.instruments = score.lineup.map(
      (id) => score.seats.find((p) => p.id === id)?.instrument ?? '',
    );
    const save = saveManager.load();
    this._done = new Set(save.gesturesDone);
    this.teaching = new TapTeaching(save.tapsMade);
    this._lastAct = _d.act();
    this._badge = new ComboBadge(_d.scene, showLayout().bar);
    bakeGraphics(_d.scene, STAR.key, STAR.radius + STAR_OUTLINE, (g) => {
      drawStarIcon(g, STAR.radius + STAR_OUTLINE, COLOUR.ink);
      drawStarIcon(g, STAR.radius, COLOUR.sunnyGold);
    });
  }

  /** The player's combo of PERFECT blasts. */
  get combo(): number {
    return this._combo;
  }

  /** The music's clock starts here (GO), for the fallback beat when no sound runs. */
  begin(time: number): void {
    this._startedAt = time;
  }

  /** The gesture a musician on stage is played with. */
  gestureOf(spinner: Spinner): Gesture {
    return this.seats[this._d.spinners().indexOf(spinner)] ?? 'hold';
  }

  /** True once the player has performed `gesture` in a show. */
  isDone(gesture: Gesture): boolean {
    return this._done.has(gesture);
  }

  /** The player has performed `gesture`: remembered in the save. */
  markDone(gesture: Gesture): void {
    if (this._done.has(gesture)) return;
    this._done.add(gesture);
    const save = saveManager.load();
    saveManager.save({ ...save, gesturesDone: [...this._done] });
  }

  /** Where in the beat the music is, 0 to 1: heard from the orchestra, or by the clock when no sound runs. */
  beatPhase(time: number): number {
    const heard = audioOrchestra.beatPhase();
    return heard > 0 ? heard : clockBeatPhase(time - this._startedAt, this._bpm);
  }

  /** How much of the usual stream fill this musician takes. */
  fillScale(spinner: Spinner): number {
    return streamFill(this.gestureOf(spinner));
  }

  /** How much of the usual tap blast this musician takes at `time`: a tap on the beat is PERFECT and takes double. */
  blastScale(spinner: Spinner, time: number): number {
    this._lastBlastPerfect = isPerfect(this.beatPhase(time));
    return blastFill(this.gestureOf(spinner), this._lastBlastPerfect);
  }

  /** A blast has landed on `spinner` (just after `blastScale`): a PERFECT counts, pays and sparks. */
  onBlast(spinner: Spinner, time: number): void {
    const gesture = this.gestureOf(spinner);
    this._d.fx.strike(spinner, this._lastBlastPerfect);
    if (!this._lastBlastPerfect || gesture === 'sweep') return;
    this._combo += 1;
    this._lastPerfectAt = time;
    this._badge.set(this._combo);
    this._d.pay.payBurst([spinner], perfectCoins(this._combo, this._d.pay.fullTick()));
    this._d.nudgeWetness(PERFECT_WETNESS);
    this._star(spinner.x, spinner.y - spinner.def.r * spinner.scaleX);
  }

  /** One frame of play: ends a stale combo, finds the aim crossing swept instruments, and notes a hold done. */
  update(time: number, deltaMs: number): void {
    const band = this._d.spinners();
    if (this._combo > 0 && comboExpired(time - this._lastPerfectAt, MS_PER_MINUTE / this._bpm)) {
      this._combo = 0;
      this._badge.set(0);
    }
    const act = this._d.act();
    if (act !== this._lastAct) {
      this._lastAct = act;
      this.teaching.actChanged();
    }
    const hand = this._d.hand();
    const strikers = band.filter((s) => this.gestureOf(s) === 'tap' && !s.silenced);
    const discs = strikers.map((s) => ({ id: s.id, x: s.x, y: s.y, r: s.def.r * s.scaleX }));
    for (const id of this._arrivals.update(hand, discs, time)) {
      const arrived = strikers.find((s) => s.id === id);
      if (arrived) this._d.strike(arrived);
    }
    const sweepers = band.filter((s) => this.gestureOf(s) === 'sweep' && !s.silenced);
    const bodies = sweepers.map((s) => ({ id: s.id, x: s.x, y: s.y, r: s.def.r * s.scaleX }));
    for (const crossing of this._tracker.update(hand, bodies, deltaMs)) {
      const spinner = sweepers.find((s) => s.id === crossing.id);
      if (spinner) this._sweep(spinner, crossing.gain);
    }
    if (!this.isDone('hold')) {
      const held = band.find(
        (s) =>
          this.gestureOf(s) === 'hold' &&
          s.playingState !== SpinnerState.STOPPED &&
          s.playingState !== SpinnerState.SLOW,
      );
      if (held) this.markDone('hold');
    }
  }

  /** A new touch began: the aim jumped to it, so the paths of the aim are forgotten. */
  reset(): void {
    this._tracker.reset();
    this._arrivals.reset();
  }

  /** The struck instrument whose disc, grown by `margin` px, holds `point` (the nearest one), or null. */
  nearestTap(point: { readonly x: number; readonly y: number }, margin: number): Spinner | null {
    let best: Spinner | null = null;
    let bestGap = Infinity;
    for (const s of this._d.spinners()) {
      if (s.silenced || this.gestureOf(s) !== 'tap') continue;
      const r = s.def.r * s.scaleX;
      const gap = Math.hypot(point.x - s.x, point.y - s.y) - r;
      if (gap <= margin && gap < bestGap) {
        best = s;
        bestGap = gap;
      }
    }
    return best;
  }

  /** A real tap (press and release in place, or a click) at `point`: counts toward the teaching when it lands on or near a struck instrument. */
  registerTap(point: { readonly x: number; readonly y: number }): void {
    if (!this.nearestTap(point, TAP_NEAR_MARGIN)) return;
    const before = this.teaching.total;
    this.teaching.tap();
    if (before < TAUGHT_TAPS) {
      saveManager.save({ ...saveManager.load(), tapsMade: this.teaching.total });
    }
  }

  /** The aim has crossed `spinner`: it gains `gain` speed and its instrument sounds. */
  crossNow(spinner: Spinner, gain: number): void {
    this._sweep(spinner, Math.min(gain, MAX_SPINNER_SPEED));
  }

  private _sweep(spinner: Spinner, gain: number): void {
    spinner.hit(gain);
    spinner.pulse(1);
    spawnSparks(this._d.scene, spinner.x, spinner.y, COLOUR.sunnyGold);
    const seat = this._d.spinners().indexOf(spinner);
    if (seat >= 0) audioOrchestra.onSpinnerHit(seat);
    this.markDone('sweep');
  }

  /** A small gold star bursts at (x, y) and fades. */
  private _star(x: number, y: number): void {
    const scene = this._d.scene;
    const star = scene.add.image(x, y, STAR.key).setScale(BAKED_SCALE).setDepth(STAR.depth);
    scene.tweens.add({
      targets: star,
      scale: BAKED_SCALE * STAR.growth,
      y: y - STAR.lift,
      alpha: 0,
      duration: STAR.ms,
      ease: EASE.standardOut,
      onComplete: () => star.destroy(),
    });
  }
}
