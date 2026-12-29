/** Pure rules of the carnival's jeopardy (unit-tested): the world tiers, aimed bombs, the heart rubber band, gentle mode, and that a heart is the only thing ever lost. */

import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { holdOn } from '../hold/holdState';
import type { Rng } from '../behaviours';
import type { MissileLaunch } from '../bossRules';
import {
  AIM_JITTER_PX,
  BOSS_GRACE,
  FAST_BELOW_LINE,
  GENTLE,
  HEALTH,
  HEART,
  KEEP_LAST_HEART_UP_TO,
  KO_BUCKETS,
  AIM_EVERY_MS,
  MIN_TELEGRAPH_S,
  PHEW_S,
  WIDE_MIN_PX,
  WORLD_TIERS,
  type WorldTier,
} from './jeopardy.data';

/** The world's number on the journey, 1-based (an id off the journey counts as the first). */
export function worldNumber(placeId: string): number {
  const i = MAP_PLACES.findIndex((p) => p.id === placeId);
  return i < 0 ? 1 : i + 1;
}

/** What the boss's bombs do in world number `world`, with gentle mode's help folded in. */
export interface BombTier {
  readonly telegraphS: number;
  readonly speed: number;
  readonly aimed: readonly [number, number, number];
}

export function tierFor(world: number, gentle: boolean, slow = 1): BombTier {
  const row: WorldTier =
    WORLD_TIERS.find((t) => world <= t.upTo) ?? (WORLD_TIERS[WORLD_TIERS.length - 1] as WorldTier);
  const aimed = row.aimed.map((n) => (gentle && n > 0 ? Math.max(1, Math.floor(n / 2)) : n));
  return {
    telegraphS: Math.max(MIN_TELEGRAPH_S, row.telegraphS * (gentle ? GENTLE.telegraph : 1)),
    speed: row.speed * (gentle ? GENTLE.speed : 1) * slow,
    aimed: aimed as unknown as readonly [number, number, number],
  };
}

/** How many of an attack's bombs the tier aims at Granny in boss phase `phase` (0 to 2). */
export function aimedFor(tier: BombTier, phase: number): number {
  return tier.aimed[Math.min(2, Math.max(0, Math.floor(phase)))] ?? 0;
}

/** Where a launch would reach the floor line, or null when it is not falling. */
export function landingX(l: MissileLaunch, landY: number): number | null {
  return l.vy <= 0 ? null : l.x + l.vx * ((landY - l.y) / l.vy);
}

export interface PlanSpec {
  readonly tier: BombTier;
  /** The boss phase, 0 to 2. */
  readonly phase: number;
  readonly grannyX: number;
  /** Where bombs reach the floor, and the play line (the decision line), px. */
  readonly landY: number;
  readonly lineY: number;
  readonly rng: Rng;
  /** At most this many are aimed whatever the tier says (0 in the opening of a fight). */
  readonly maxAimed?: number | undefined;
}

export type PlannedLaunch = MissileLaunch & { aimed: boolean };

/** Whether an attack whose bombs leave `launchMs` into the fight may aim at Granny (never in its opening). */
export function aimAllowed(launchMs: number): boolean {
  return launchMs >= BOSS_GRACE.aimFromMs;
}

/** Whether an attack starting at fight time `ms` is far enough from the last aimed one (`lastMs`, -1: none); only the first world spaces them. */
export function aimSpaced(world: number, ms: number, lastMs: number): boolean {
  return world > 1 || lastMs < 0 || ms - lastMs >= AIM_EVERY_MS.world1;
}

/** An attack's wind-up, ms, and the least warning its bombs give, s (0: the tier's own). */
export interface AttackPace {
  readonly tellMs: number;
  readonly warnS: number;
}

/** The pace of an attack in world `world` whose phase winds up for `tellMs`: the first that aims at Granny in the first worlds is slow. */
export function attackPace(world: number, tellMs: number, firstAimed: boolean): AttackPace {
  if (!firstAimed || world > BOSS_GRACE.slowFirstUpTo) return { tellMs, warnS: 0 };
  return { tellMs: Math.max(tellMs, BOSS_GRACE.slowTellMs), warnS: BOSS_GRACE.slowWarnS };
}

/** Re-aims a launch at a floor point `tx`, keeping its speed (times `scale`), and slows it so the warning above the line lasts `telegraphS`. */
function aimAt(l: MissileLaunch, tx: number, scale: number, s: PlanSpec): MissileLaunch {
  const dx = tx - l.x;
  const dy = s.landY - l.y;
  const len = Math.hypot(dx, dy) || 1;
  let speed = Math.hypot(l.vx, l.vy) * scale;
  const above = s.lineY - l.y;
  if (above > 0) speed = Math.min(speed, (above * len) / (dy * s.tier.telegraphS));
  return { ...l, vx: (dx / len) * speed, vy: (dy / len) * speed };
}

/**
 * Which of an attack's bombs are aimed at Granny (the tier's number for the phase, the ones
 * landing nearest her), re-aimed to land on her and slowed above the play line so the warning
 * lasts; every other bomb is pushed to land wide of her (no damage, no sign).
 */
export function planBombs(launches: readonly MissileLaunch[], s: PlanSpec): PlannedLaunch[] {
  const want = Math.min(s.maxAimed ?? Infinity, aimedFor(s.tier, s.phase));
  const nearness = launches
    .map((l, i) => ({ i, d: Math.abs((landingX(l, s.landY) ?? 1e9) - s.grannyX) }))
    .sort((a, b) => a.d - b.d);
  const aimedIdx = new Set(
    nearness
      .filter((n) => n.d < 1e8)
      .slice(0, want)
      .map((n) => n.i),
  );
  return launches.map((l, i) => {
    if (aimedIdx.has(i)) {
      const tx = s.grannyX + (s.rng() * 2 - 1) * AIM_JITTER_PX;
      return { ...aimAt(l, tx, s.tier.speed, s), aimed: true };
    }
    const at = landingX(l, s.landY);
    let tx = at ?? l.x;
    if (Math.abs(tx - s.grannyX) < WIDE_MIN_PX)
      tx = s.grannyX + (tx >= s.grannyX ? 1 : -1) * (WIDE_MIN_PX + s.rng() * WIDE_MIN_PX * 0.5);
    return { ...aimAt(l, tx, s.tier.speed, s), aimed: false };
  });
}

/** Whether a bomb landing at `x` hurts Granny standing at `grannyX`: aimed, and inside her hit zone. */
export function hurtsGranny(aimed: boolean, x: number, grannyX: number, radius: number): boolean {
  return aimed && Math.abs(x - grannyX) <= radius;
}

/** The speed multiple of an aimed bomb: fast once it is below the play line, where the decision is made. */
export function lineSpeed(aimed: boolean, y: number, lineY: number): number {
  return aimed && y > lineY ? FAST_BELOW_LINE : 1;
}

/** Seconds before an aimed bomb reaches the play line (0 once it is past it). */
export function secondsToLine(y: number, vy: number, lineY: number): number {
  return y >= lineY ? 0 : vy <= 0 ? Infinity : (lineY - y) / vy;
}

/** A shot-down aimed bomb in its last stretch above the line is a "Phew!". */
export function isPhew(aimed: boolean, secondsLeft: number): boolean {
  return aimed && secondsLeft <= PHEW_S;
}

/**
 * Whether coins can be taken from the counter at all (a thief's grab, a landed bomb's cost): never
 * while hearts are on. There is one kind of loss, and it is a heart.
 */
export function coinsCanBeLost(heartsOn: boolean): boolean {
  return !heartsOn;
}

/** The funnel bucket of a knock-out in world number `world`. */
export function worldBucket(world: number): string {
  return (
    KO_BUCKETS.find((b) => world <= b.upTo) ??
    (KO_BUCKETS[KO_BUCKETS.length - 1] as { name: string })
  ).name;
}

/** Whether a hit on Granny with `hearts` left in world `world` is spared: the taster world never knocks her out. */
export function keepsLastHeart(world: number, hearts: number): boolean {
  return !holdOn() && world <= KEEP_LAST_HEART_UP_TO && hearts <= 1;
}

/** Hearts on arriving in a new world: topped up to at least two, never above the most she can hold. */
export function arrivalHearts(hearts: number, max: number): number {
  return Math.min(max, Math.max(hearts, HEALTH.arrivalFloor));
}

export interface GentleHistory {
  readonly world: number;
  readonly koInWorld: number;
  /** Times (ms of live play) she lost a heart. */
  readonly hitTimes: readonly number[];
}

/** Whether gentle mode (silent help) is on for this history. */
export function gentleFor(h: GentleHistory, nowMs: number): boolean {
  if (holdOn()) return false;
  if (h.koInWorld >= GENTLE.koInWorld) return true;
  if (h.world === 1 && h.koInWorld >= GENTLE.koInFirstWorld) return true;
  return h.hitTimes.filter((t) => nowMs - t <= GENTLE.hitsWindowMs).length >= GENTLE.hitsInWindow;
}

export interface HeartAsk {
  readonly hearts: number;
  readonly max: number;
  /** Live play since the last heart balloon was thrown, ms. */
  readonly sinceSpawnMs: number;
  /** Live play since hearts dropped to one, ms (Infinity when she is not on one). */
  readonly sinceLowMs: number;
  /** A balloon has already been thrown since the drop to one. */
  readonly spawnedSinceLow: boolean;
  readonly gentle: boolean;
  /** 0 to 1: where in the jitter band this interval falls. */
  readonly jitter: number;
}

/** The heart rubber band: none while she is full, about one in 35 s at two hearts, one soon after dropping to one and then about every 15 s. */
export function heartDue(a: HeartAsk): boolean {
  if (a.hearts >= a.max || a.hearts <= 0) return false;
  const k = a.gentle ? GENTLE.intervals : 1;
  if (a.hearts === 1) {
    if (!a.spawnedSinceLow) return a.sinceLowMs >= HEART.lowFirstMs * k;
    return a.sinceSpawnMs >= HEART.lowEveryMs * k;
  }
  const every = HEART.midLowMs + (HEART.midHighMs - HEART.midLowMs) * a.jitter;
  return a.sinceSpawnMs >= every * k;
}

/** A balloon's look by how low Granny is: bigger, slower and longer on screen at one heart. */
export function balloonFor(hearts: number): { size: number; speed: number; stay: number } {
  const low = hearts <= 1;
  return {
    size: HEART.sizePx * (low ? HEART.lowSize : 1),
    speed: HEART.speed * (low ? HEART.lowSlow : 1),
    stay: low ? HEART.lowStay : 1,
  };
}
