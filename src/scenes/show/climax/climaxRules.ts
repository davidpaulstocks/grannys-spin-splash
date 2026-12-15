/**
 * The big moments' pure parts (unit-tested): the comet's arc, the directions shards fly, the
 * schedule of the coin rain, the cage's fragments, the padlock's bonus and the climax's timeline
 * as a list of beats.
 */

import { arcPoint, type Pt } from '../cageRules';
import { visitorScale } from '../showRules';
import {
  COMET,
  PADLOCK_BONUS_FRACTION,
  PADLOCK_BONUS_MIN,
  HIT_STOP_MS,
  LOCK_BREAK,
  LOW_POWER_SHARE,
  MONEY,
  SHATTER,
} from './climax.data';

/** The coins a padlock breaking pays: a treat's worth, through the show's pay path. */
export function padlockBonus(band: number, coinBoost: number): number {
  return Math.max(
    PADLOCK_BONUS_MIN,
    Math.round(PADLOCK_BONUS_FRACTION * visitorScale(band, coinBoost)),
  );
}

/** How many of `count` particles to use: all of them, or a third on a phone (at least one). */
export function particleCount(count: number, lowPower: boolean): number {
  return lowPower ? Math.max(1, Math.round(count * LOW_POWER_SHARE)) : count;
}

/** The comet's place `t` (0 to 1) on its way from the star to the padlock: an arc that bows up. */
export function cometPoint(from: Pt, to: Pt, t: number): Pt {
  return arcPoint(from, to, COMET.lift, t);
}

/** A small deterministic random sequence (mulberry32), so schedules and shard directions are the same each run and testable. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One shard's flight: the direction (radians), its speed (px/s) and its spin (deg/s). */
export interface ShardFlight {
  readonly angle: number;
  readonly speed: number;
  readonly spin: number;
}

/** `count` shards fanned evenly all the way round, each a little jittered in angle and speed. */
export function shardFlights(count: number, speed: number, seed = 7): readonly ShardFlight[] {
  const rand = seeded(seed);
  return Array.from({ length: count }, (_, i) => ({
    angle: ((i + (rand() - 0.5) * 0.7) / count) * Math.PI * 2,
    speed: speed * (0.55 + rand() * 0.6),
    spin: (rand() - 0.5) * 2 * 720,
  }));
}

/** One coin of the rain: when it starts (ms after the rain begins), where across the stage (0 to 1), how fast it falls and how it spins. */
export interface RainDrop {
  readonly at: number;
  readonly xShare: number;
  readonly fallMs: number;
  readonly spin: number;
}

/** The rain from `startMs` to `endMs`: `perSecond` coins a second, spread across the stage, in time order. */
export function rainSchedule(
  startMs: number,
  endMs: number,
  perSecond: number,
  seed = 11,
): readonly RainDrop[] {
  const rand = seeded(seed);
  const count = Math.max(0, Math.floor(((endMs - startMs) / 1000) * perSecond));
  const gap = count > 0 ? (endMs - startMs) / count : 0;
  return Array.from({ length: count }, (_, i) => ({
    at: startMs + i * gap + rand() * gap * 0.8,
    xShare: rand(),
    fallMs: MONEY.rainFallMs * (0.8 + rand() * 0.45),
    spin: (rand() < 0.5 ? -1 : 1) * MONEY.rainSpin * (0.4 + rand() * 0.6),
  })).sort((a, b) => a.at - b.at);
}

/** One piece of the cage: its column and row in the grid and the velocity it flies away at (px/s). */
export interface Fragment {
  readonly col: number;
  readonly row: number;
  readonly vx: number;
  readonly vy: number;
  readonly spin: number;
}

/** The cage's pieces: each flies away from the cage's centre, and a little up. */
export function fragmentFlights(
  cols: number,
  rows: number,
  speed = SHATTER.speed,
  seed = 3,
): readonly Fragment[] {
  const rand = seeded(seed);
  const out: Fragment[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const dx = (col + 0.5) / cols - 0.5;
      const dy = (row + 0.5) / rows - 0.5;
      const length = Math.max(0.2, Math.hypot(dx, dy) * 2);
      const gain = speed * (1 - SHATTER.speedSpread + rand() * SHATTER.speedSpread * 2);
      out.push({
        col,
        row,
        vx: (dx / length) * gain * 1.6,
        vy: (dy / length) * gain - SHATTER.lift * (0.6 + rand() * 0.6),
        spin: (rand() - 0.5) * 2 * SHATTER.spin,
      });
    }
  }
  return out;
}

/** How long a padlock takes to break once the comet has hit: the hit-stop, the swell and the crack, ms. */
export function lockBreakMs(big: boolean): number {
  return HIT_STOP_MS + (big ? LOCK_BREAK.bigSwellMs : LOCK_BREAK.swellMs) + LOCK_BREAK.crackMs;
}

/** The pause between the last padlock bursting and the cage shattering, ms. */
export const SHATTER_GAP_MS = 60;
/** The pause between the cage shattering and the leader leaping, ms. */
export const LEAP_GAP_MS = 50;
/** When the water turns to money, ms after the third star. */
export const MONEY_AT_MS = 1500;
/** When the comet leaves the third star (the flash and the hit-stop come first), ms. */
export const THIRD_COMET_AT_MS = 150;

/** In the Grand Finale the gold begins this soon; a free leader leaps this soon, ms. */
export const FINALE_MONEY_AT_MS = 500;
export const FREE_LEAP_AT_MS = 600;

/** The beats of a climax or a padlock moment. */
export type ClimaxBeat =
  | 'idle'
  | 'star'
  | 'comet'
  | 'padlock'
  | 'shatter'
  | 'leap'
  | 'money'
  | 'bow'
  | 'done';

/** A beat and when it starts, ms after the star fills. */
export interface TimedBeat {
  readonly beat: ClimaxBeat;
  readonly at: number;
}

/** When the comet leaves the star in acts one and two, ms. */
export const PADLOCK_COMET_AT_MS = 100;

/** The padlock moment of act one or two: the star swells, the comet flies, the padlock breaks. */
export const PADLOCK_TIMELINE: readonly TimedBeat[] = [
  { beat: 'star', at: 0 },
  { beat: 'comet', at: PADLOCK_COMET_AT_MS },
  { beat: 'padlock', at: PADLOCK_COMET_AT_MS + COMET.flightMs },
];

/** What the third star triggers. */
export interface ClimaxShape {
  /** The bandleader is still in its cage. */
  readonly caged: boolean;
  /** The Grand Finale: no cage, no leader, just the gold shower. */
  readonly finale: boolean;
  /** The Frenzy's length, ms: the sequence ends with the band's bow when it does. */
  readonly frenzyMs: number;
}

/** When each beat of the third star begins, ms after it fills, in order (ties keep their order: the later one is the one playing). */
export function climaxTimeline(shape: ClimaxShape): readonly TimedBeat[] {
  const start: TimedBeat[] = [{ beat: 'star', at: 0 }];
  if (shape.finale) {
    start.push({ beat: 'money', at: FINALE_MONEY_AT_MS });
  } else if (shape.caged) {
    const impact = THIRD_COMET_AT_MS + COMET.bigFlightMs;
    const shatter = impact + lockBreakMs(true) + SHATTER_GAP_MS;
    start.push(
      { beat: 'comet', at: THIRD_COMET_AT_MS },
      { beat: 'padlock', at: impact },
      { beat: 'shatter', at: shatter },
      { beat: 'leap', at: shatter + LEAP_GAP_MS },
      { beat: 'money', at: MONEY_AT_MS },
    );
  } else {
    start.push({ beat: 'leap', at: FREE_LEAP_AT_MS }, { beat: 'money', at: MONEY_AT_MS });
  }
  start.push({ beat: 'bow', at: shape.frenzyMs });
  return start;
}

/** The beat playing `ms` after the star filled: the last one begun, or 'star' before any other. */
export function beatAt(timeline: readonly TimedBeat[], ms: number): ClimaxBeat {
  let found: ClimaxBeat = 'star';
  for (const b of timeline) if (b.at <= ms) found = b.beat;
  return found;
}

/** The time bonus split into `chunks` payments that add up to exactly `coins` (the last takes the remainder). */
export function pourAmounts(coins: number, chunks: number): readonly number[] {
  const each = Math.floor(coins / chunks);
  return Array.from({ length: chunks }, (_, i) => (i === chunks - 1 ? coins - each * i : each));
}

/** What a skipped pour still owes: the chunks not paid yet, summed (so a skip pays the same total as watching it). */
export function pourOwed(amounts: readonly number[], paid: number): number {
  return amounts.slice(Math.max(0, paid)).reduce((a, b) => a + b, 0);
}

/** Whether a press fast-forwards the climax: the payoff has been seen (`unlockMs` after the third star) and it has not been skipped. */
export function canSkipClimax(sinceThirdMs: number, unlockMs: number, skipped: boolean): boolean {
  return !skipped && sinceThirdMs >= unlockMs;
}
