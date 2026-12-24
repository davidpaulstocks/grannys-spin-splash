/** Pure rules of the launchers: a blaster's spec, the fan, the draw time, the splash, a bounce's hop and the puddle's tick (no Phaser, unit-tested). */

import {
  ARCHETYPES,
  GROWTH,
  LAUNCHER_BY_GUN,
  LAUNCHER_BY_GUN_PAY,
  STAGE_BY_RARITY_RANK,
} from './launcher.data';
import type { LauncherId, LauncherSpec } from './launcher.types';
import { payGrown } from './payloads/payGrowth';

export interface Pt {
  readonly x: number;
  readonly y: number;
}

export interface BlasterFacts {
  readonly id: string;
  /** 0 (common) to 8 (ultimate). */
  readonly rarityRank: number;
  readonly powerRating: number;
}

/**
 * The launcher id of a blaster (a blaster not in the table throws in tests and falls back to the plain
 * bomb). With the `pay` arm on (`pay`), a volley, cluster, roller or mega launcher throws its own.
 */
export function launcherIdFor(gunId: string, pay = false): LauncherId {
  return (pay ? LAUNCHER_BY_GUN_PAY : LAUNCHER_BY_GUN)[gunId] ?? 'bomb';
}

/** The stage 0..3 of a rarity rank. */
export function stageOf(rarityRank: number): number {
  return (
    STAGE_BY_RARITY_RANK[Math.max(0, Math.min(STAGE_BY_RARITY_RANK.length - 1, rarityRank))] ?? 0
  );
}

/** How much a rating grows the splash radius: 1 at the first blaster, a little more per tenfold, capped. */
export function powerFactor(rating: number): number {
  const decades = Math.log10(Math.max(1, rating) / GROWTH.baseRating);
  return Math.min(GROWTH.maxPowerFactor, 1 + GROWTH.perDecadeOfPower * Math.max(0, decades));
}

/**
 * The spec a blaster launches with: its archetype grown by stage (more bombs, more bounces, longer
 * puddles) and power (wider splashes). With the `pay` arm on (`pay`) its bombs fly by time, the new
 * payloads and slow engines grow as `payGrown` says and the ladder floor lifts it (not when `floor`
 * is false: the floor is derived from the specs before it).
 */
export function launcherFor(g: BlasterFacts, pay = false, floor = true): LauncherSpec {
  const a = ARCHETYPES[launcherIdFor(g.id, pay)];
  const stage = stageOf(g.rarityRank);
  const grow = (1 + GROWTH.perStage * stage) * powerFactor(g.powerRating);
  const r = (v: number): number => Math.min(GROWTH.radiusCapPx, Math.round(v * grow));
  let spec: LauncherSpec = { ...a, stage, gunId: g.id };
  if (a.splash > 0) spec = { ...spec, splash: r(a.splash), shake: a.shake * (1 + 0.3 * stage) };
  if (a.id === 'bomb' && stage >= GROWTH.bombSplashStage)
    spec = { ...spec, splash: r(GROWTH.bombSplash) };
  if (a.id === 'bomb' && stage >= GROWTH.bombTwinStage) spec = { ...spec, fan: 2, fanStep: 0.07 };
  if (a.id === 'triple' && stage >= GROWTH.fanStage)
    spec = {
      ...spec,
      fan: a.fan + GROWTH.fanExtra,
      fanStep: a.fanStep * 0.85,
      splash: stage >= 3 ? r(45) : 0,
    };
  if (a.id === 'bouncer')
    spec = { ...spec, bounces: a.bounces + GROWTH.bounceStages.filter((s) => stage >= s).length };
  if (a.id === 'piercer')
    spec = {
      ...spec,
      size: a.size * (1 + GROWTH.piercerSizePerStage * stage),
      splash: stage >= 2 ? r(50) : 0,
    };
  if (a.id === 'puddle')
    spec = { ...spec, puddleR: r(a.puddleR), puddleS: a.puddleS + GROWTH.puddleSPerStage * stage };
  if (a.id === 'rapid') spec = { ...spec, burst: a.burst + GROWTH.rapidPerStage * stage };
  return pay ? payGrown(spec, grow, floor) : spec;
}

/** The power a held pull may use: a quick pull fires at once at up to `drawFloor`, a full one needs `drawMs`. */
export function drawnPower(
  pull: number,
  heldMs: number,
  spec: Pick<LauncherSpec, 'drawMs'>,
): number {
  if (spec.drawMs <= 0) return pull;
  const cap = Math.min(
    1,
    GROWTH.drawFloor + (1 - GROWTH.drawFloor) * (Math.max(0, heldMs) / spec.drawMs),
  );
  return Math.min(pull, cap);
}

/** The angle offsets of a fan of `n` bombs about the line. */
export function fanOffsets(n: number, step: number): number[] {
  return Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * step);
}

/** Where each bomb of a fan lands: the same distance `dist` from `origin`, each turned by its offset (the rings drawn are these). */
export function fanLandings(
  origin: Pt,
  angle: number,
  dist: number,
  offsets: readonly number[],
): Pt[] {
  return offsets.map((o) => ({
    x: origin.x + Math.cos(angle + o) * dist,
    y: origin.y + Math.sin(angle + o) * dist,
  }));
}

/** How many bombs fly from one release at pull `power`: a light pull throws fewer of a rapid burst. */
export function burstCount(spec: Pick<LauncherSpec, 'burst'>, power: number): number {
  return spec.burst <= 1
    ? 1
    : Math.max(2, Math.round(2 + (spec.burst - 2) * Math.max(0, Math.min(1, power))));
}

export interface Spot extends Pt {
  readonly r: number;
  readonly id: number;
}

/** The spots within `radius` of (x, y) by their edge, nearest first, at most `max`, none already in `skip`. */
export function inRadius(
  spots: readonly Spot[],
  x: number,
  y: number,
  radius: number,
  skip: ReadonlySet<number>,
  max = 8,
): Spot[] {
  return spots
    .filter((s) => !skip.has(s.id) && Math.hypot(s.x - x, s.y - y) - s.r <= radius)
    .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))
    .slice(0, max);
}

/** The spot a bounce at (x, y) hops to: the nearest within `range`, else null. */
export function hopTarget(
  spots: readonly Spot[],
  x: number,
  y: number,
  range: number,
  skip: ReadonlySet<number>,
): Spot | null {
  let best: Spot | null = null;
  let bestD = range;
  for (const s of spots) {
    if (skip.has(s.id)) continue;
    const d = Math.hypot(s.x - x, s.y - y);
    if (d < bestD) {
      bestD = d;
      best = s;
    }
  }
  return best;
}

/** How long between a puddle's hits, s. */
export const PUDDLE_TICK_S = 0.45;
