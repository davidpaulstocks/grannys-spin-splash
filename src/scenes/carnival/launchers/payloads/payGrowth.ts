/**
 * How the `pay` arm grows a launcher's spec (pure, unit-tested): the volley's balloons and the cluster's
 * bomblets by stage (a catalogue row's count wins), the cluster's bomblet splash, the mega's splash
 * (capped at 320 px, for the mega only) and its aftershock from stage 2; a seeker's darts and a
 * geyser's columns by stage (a catalogue row's count wins when higher), a geyser's column time and a
 * sticky blob's catch; and the wider splash a slow engine gets. Called by `launcherFor` after today's
 * growth; never with the arm off.
 */

import { rowOf } from '../catalogRules';
import { GROWTH } from '../launcher.data';
import type { LauncherSpec } from '../launcher.types';
import { PAY_BUILT_PAYLOADS } from './payBuilt';
import { PAY_ARCHETYPES } from './payloadArchetypes';
import { CLUSTER, MEGA, ROLLER, VOLLEY } from './payload.data';
import { GEYSER, SEEKER, STICKY } from './payload2.data';
import { hitsWide, slowSplashFloor } from './slowWide';

/** A count from a stage table, or the catalogue's own when it gives one, held to `max`. */
export function countFor(
  table: readonly number[],
  stage: number,
  own: number | undefined,
  max: number,
): number {
  const byStage = table[Math.max(0, Math.min(table.length - 1, stage))] ?? table[0] ?? 1;
  return Math.max(1, Math.min(max, own ?? byStage));
}

/** A stage's entry of a table by stage (the last entry for a stage past its end). */
export function byStage(table: readonly number[], stage: number): number {
  return table[Math.max(0, Math.min(table.length - 1, stage))] ?? table[0] ?? 0;
}

/** A count by stage, or the catalogue's own when it is higher, held to `max`. */
export function countAtLeast(
  table: readonly number[],
  stage: number,
  own: number | undefined,
  max: number,
): number {
  return Math.max(1, Math.min(max, Math.max(byStage(table, stage), own ?? 0)));
}

/** A mega's splash and aftershock for a growth factor `grow` and a stage: the splash capped at `MEGA.capPx`. */
export function megaRings(grow: number, stage: number): { splash: number; aftershock: number } {
  const splash = Math.min(MEGA.capPx, Math.round(PAY_ARCHETYPES.mega.splash * grow));
  const aftershock = stage >= MEGA.aftershockStage ? Math.round(splash * MEGA.aftershockMul) : 0;
  return { splash, aftershock };
}

/**
 * The spec with the `pay` arm on: flight by time (`pay`), and what the four payloads and slow engines
 * add. A volley's balloons splash from stage 3 and a roller's bowled things from stage 2, as the triple
 * and the piercer they stood in for did, so switching the arm on never makes a launcher weaker in kind.
 */
export function payGrown(spec: LauncherSpec, grow: number): LauncherSpec {
  const row = rowOf(spec.gunId);
  const r = (v: number): number => Math.min(GROWTH.radiusCapPx, Math.round(v * grow));
  let s: LauncherSpec = { ...spec, pay: true };
  if (s.id === 'volley')
    s = {
      ...s,
      count: countFor(VOLLEY.countByStage, s.stage, row?.count, VOLLEY.maxCount),
      splash: s.stage >= VOLLEY.splashStage ? r(VOLLEY.splashPx) : 0,
    };
  if (s.id === 'cluster')
    s = {
      ...s,
      count: countFor(CLUSTER.countByStage, s.stage, row?.count, CLUSTER.maxCount),
      bomblet: r(CLUSTER.bombletSplashPx),
    };
  if (s.id === 'roller')
    s = { ...s, bowl: s.stage >= ROLLER.bowlStage ? r(ROLLER.bowlSplashPx) : 0 };
  if (s.id === 'mega') s = { ...s, ...megaRings(grow, s.stage) };
  if (s.id === 'seeker')
    s = {
      ...s,
      count: countAtLeast(SEEKER.countByStage, s.stage, row?.count, SEEKER.maxCount),
      splash: s.stage >= SEEKER.splashStage ? r(SEEKER.splashPx) : 0,
    };
  if (s.id === 'geyser')
    s = {
      ...s,
      count: countAtLeast(GEYSER.columnsByStage, s.stage, row?.count, GEYSER.maxColumns),
      columnS: byStage(GEYSER.secondsByStage, s.stage),
    };
  if (s.id === 'sticky') s = { ...s, catchPx: r(STICKY.catchPx) };
  if (row && hitsWide(row, PAY_BUILT_PAYLOADS))
    s = { ...s, landSplash: slowSplashFloor(grow, GROWTH.radiusCapPx) };
  return s;
}
