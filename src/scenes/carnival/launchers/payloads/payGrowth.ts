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
import { MACARON, RAPID } from './payload3.data';
import { BOLA, FREEZE, PINBALL, RAIN, VORTEX, WAVE } from './payload4.data';
import { liftSpec } from './ladderFloor';
import { LADDER_FLOOR } from './ladderFloor.data';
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
 * Round 3: a rapid walks (its bombs land along a line, a catalogue count winning when higher, a small
 * splash each from the second stage), a cluster grows by its count only (its splash and its
 * bomblets' stay their size), the last launcher throws its own volley of small clusters, and last of
 * all the ladder floor's lift (`ladderFloor.data.ts`) is applied, unless `floor` is false (the floor
 * is derived from the specs before it).
 */
export function payGrown(spec: LauncherSpec, grow: number, floor = true): LauncherSpec {
  const row = rowOf(spec.gunId);
  const r = (v: number): number => Math.min(GROWTH.radiusCapPx, Math.round(v * grow));
  let s: LauncherSpec = { ...spec, pay: true };
  if (s.id === 'volley')
    s = {
      ...s,
      count: countFor(VOLLEY.countByStage, s.stage, row?.count, VOLLEY.maxCount),
      splash: s.stage >= VOLLEY.splashStage ? r(VOLLEY.splashPx) : 0,
    };
  // Trimmed in round 3: a cluster grows by its count of bomblets only, every splash its own size.
  if (s.id === 'cluster')
    s = {
      ...s,
      count: countFor(CLUSTER.countByStage, s.stage, row?.count, CLUSTER.maxCount),
      splash: PAY_ARCHETYPES.cluster.splash,
      bomblet: CLUSTER.bombletSplashPx,
    };
  if (s.id === 'rapid')
    s = {
      ...s,
      burst: Math.max(s.burst, Math.min(RAPID.maxBurst, row?.count ?? 0)),
      splash: s.stage >= RAPID.splashStage ? r(RAPID.splashPx) : 0,
    };
  if (s.id === 'macaron')
    s = {
      ...s,
      count: countFor(VOLLEY.countByStage, s.stage, row?.count, VOLLEY.maxCount),
      bomblets: MACARON.bomblets,
      bomblet: MACARON.bombletSplashPx,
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
  s = phase3Grown(s, row?.count, r);
  if (row && hitsWide(row, PAY_BUILT_PAYLOADS))
    s = { ...s, landSplash: slowSplashFloor(grow, GROWTH.radiusCapPx) };
  const lift = floor ? LADDER_FLOOR[s.gunId] : undefined;
  return lift ? liftSpec(s, lift) : s;
}

/**
 * Phase 3's growth (round 4): a rain's column and its time (the same at every stage), a pinball's bounces
 * by stage (a catalogue count wins when higher), a wave's band (the same at every stage: it already
 * clears a row), a bola's bar by stage, its three pierces and, from the third stage, a small splash on
 * all it meets (as the piercer it stood in for), a freeze's reach (the puddle's) and time, a vortex's
 * reach (the same at every stage) and time.
 */
function phase3Grown(
  s: LauncherSpec,
  own: number | undefined,
  r: (v: number) => number,
): LauncherSpec {
  if (s.id === 'rain') return { ...s, areaPx: RAIN.widthPx, columnS: RAIN.seconds };
  if (s.id === 'pinball')
    return { ...s, count: countAtLeast(PINBALL.bouncesByStage, s.stage, own, PINBALL.maxBounces) };
  if (s.id === 'wave') return { ...s, areaPx: WAVE.bandPx };
  if (s.id === 'bola')
    return {
      ...s,
      areaPx: byStage(BOLA.barByStage, s.stage),
      pierce: BOLA.pierce,
      splash: s.stage >= BOLA.splashStage ? r(BOLA.splashPx) : 0,
    };
  if (s.id === 'freeze') return { ...s, areaPx: r(FREEZE.radiusPx), columnS: FREEZE.seconds };
  // A whirl's reach stays its own at every stage: it already takes a whole crowd.
  if (s.id === 'vortex') return { ...s, areaPx: VORTEX.radiusPx, columnS: VORTEX.seconds };
  return s;
}
