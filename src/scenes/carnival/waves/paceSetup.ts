/**
 * The parts of a wave's flow that follow the world's pace (pure, unit-tested; docs/PFT_PASS_PLAN_2026-12-24.md
 * item 1): how many things it throws, how soon its clock ends it, and its opening burst. A wave that
 * carries the golden parade is the parade with a few others; the first worlds' waves end by 14 s.
 * Read by the wave director and by the timeline the tests hold the worlds to, so the two agree.
 */

import { calmFlow, calmNow, enterCalm } from '../calm/calmRules';
import { view } from '../../../utils/view';
import { OPENING_BURST } from '../carnival.data';
import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { featureFor } from '../setpiece/setPieceRules';
import { OPENING_PACES, OPENING_WAVE_TIMEOUT_MS, PARADE_WAVE } from './placePace.data';
import { paceFor } from './placePace';
import { quotaFor } from './waveRules';
import { setActiveSwarm, swarmCtx, swarmFlow, type SwarmFlow } from './openingSwarm';
import { WAVE_BEATS, type ShapeId, type WaveTheme } from './waveThemes.data';
import { enterSpectacle, spectacleFlow, spectacleNow } from '../spectacle/spectacleRules';
import { first10Quota } from '../first10/first10Gate';

/** Whether wave `inRound` of lap `round` in `placeId` carries the golden parade. */
export function isParadeWave(placeId: string, inRound: number, round: number): boolean {
  return featureFor(placeId, inRound, round)?.moment === 'parade';
}

/** Things wave `inRound` throws by its schedule (a feature's own targets come on top). */
export function paceQuota(
  placeId: string,
  inRound: number,
  round: number,
  theme: WaveTheme,
): number {
  if (isParadeWave(placeId, inRound, round)) return PARADE_WAVE.fillers;
  return quotaFor(inRound, round, theme, paceFor(placeId).quotaScale);
}

/** How long wave `inRound` may run before its clock ends it, ms. */
export function paceTimeoutMs(placeId: string, inRound: number, round: number): number {
  if (isParadeWave(placeId, inRound, round)) return PARADE_WAVE.timeoutMs;
  const own = paceFor(placeId).timeoutMs;
  if (own) return own;
  const i = MAP_PLACES.findIndex((p) => p.id === placeId);
  return i >= 0 && i < OPENING_PACES.length ? OPENING_WAVE_TIMEOUT_MS : WAVE_BEATS.timeoutMs;
}

/** The flow's setup fields that follow the pace: the opening burst and the clock (and, in the swarm worlds, the crowds' size, the count and the wall's floor). */
export function paceSetup(
  placeId: string,
  inRound: number,
  round: number,
): { openBurst: number; timeoutMs: number } & Partial<
  Pick<SwarmFlow, 'quota' | 'group' | 'minAlive'>
> & { gapMs?: number; shape?: ShapeId } {
  enterCalm(placeId);
  enterSpectacle(placeId);
  const sw = swarmFlow(placeId, inRound, round);
  // The calm Garden: one or two at a time, a clear gap between, nothing hurried in.
  if (calmNow()) {
    const parade = isParadeWave(placeId, inRound, round);
    if (spectacleNow()) {
      const lively = spectacleFlow(inRound, parade, view.portrait, swarmCtx().light);
      const t = calmFlow(inRound, parade, view.portrait).timeoutMs;
      setActiveSwarm(lively);
      return { ...lively, timeoutMs: t, shape: 'trickle' };
    }
    const flow = calmFlow(inRound, parade, view.portrait);
    setActiveSwarm({ ...flow, minAlive: 1 });
    return { ...flow, shape: 'trickle' };
  }
  setActiveSwarm(sw);
  const base = {
    openBurst: inRound === 1 ? OPENING_BURST : 0,
    timeoutMs: paceTimeoutMs(placeId, inRound, round),
  };
  if (!sw) return base;
  return {
    ...base,
    openBurst: sw.openBurst,
    quota: first10Quota(placeId, inRound, round, sw.quota),
    group: sw.group,
    minAlive: sw.minAlive,
  };
}
