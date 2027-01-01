/**
 * The swarm's rules (pure, unit-tested; docs/UPLIFT_2026-12-25.md package 1): which waves of the first
 * three worlds throw bunches, how many, and what the wall keeps. Read by `paceSetup` (the director) and
 * by the timeline the tests hold the worlds to, so the two agree. Nothing here is drawn.
 */

import { fastWorld } from '../fastworlds/fastWorlds';
import { FAST_CROWDS } from '../fastworlds/fastWorlds.data';
import { view } from '../../../utils/view';
import { featureFor } from '../setpiece/setPieceRules';
import { chainOn } from '../verb/verbArms';
import { paceFor } from './placePace';
import { GARDEN_BALANCE_ON, GARDEN_WAVES, SWARM, SWARM_ON } from './swarm.data';
import { stageOf } from '../wheel/stage';

/** What a wave of the swarm changes about the plain flow. */
export interface SwarmFlow {
  /** Throws in all (whole bunches are not required: the last may be short). */
  readonly quota: number;
  /** Creatures that arrive together as one crowd. */
  readonly group: number;
  /** Thrown at the wave's first instant (0 after the first wave). */
  readonly openBurst: number;
  /** The wall is topped up at once whenever fewer are alive and more are due. */
  readonly minAlive: number;
}

/** The view the swarm is sized for. */
export interface SwarmCtx {
  readonly portrait: boolean;
  /** A slow phone (light mode): two thirds of the extra creatures. */
  readonly light: boolean;
}

let readLight: () => boolean = () => false;

/** Hands the swarm the session's light-mode reader (`systems/lightFx.ts`; bound by the scene's extras, so these rules stay free of the engine). */
export function bindSwarmLight(fn: () => boolean): void {
  readLight = fn;
}

/** The page's own view, read when a wave is built. */
export function swarmCtx(): SwarmCtx {
  return { portrait: view.portrait, light: readLight() };
}

/** Whether `placeId` is one of the journey's first worlds. */
export function isSwarmWorld(placeId: string): boolean {
  const i = stageOf(placeId);
  return i >= 0 && i < SWARM.worlds;
}

/** How many a bunch-opening wave throws at the first instant. */
export function openCount(ctx: SwarmCtx): number {
  const o = ctx.light ? SWARM.openLight : SWARM.open;
  return ctx.portrait ? o.portrait : o.landscape;
}

/** The fewest alive the wall keeps while more are due (sideways or upright). */
export function minAliveFor(ctx: SwarmCtx): number {
  return ctx.portrait ? SWARM.minAlive.portrait : SWARM.minAlive.landscape;
}

/**
 * The swarm's version of wave `inRound` of lap `round` in `placeId`, or null when the plain flow applies
 * (the switch is off, Chain Splash is off, a later world, or the Garden's golden parade, which is its own set piece).
 */
export function swarmFlow(
  placeId: string,
  inRound: number,
  round: number,
  ctx: SwarmCtx = swarmCtx(),
): SwarmFlow | null {
  if (!SWARM_ON || !chainOn() || !isSwarmWorld(placeId)) return null;
  if (featureFor(placeId, inRound, round)?.moment === 'parade') return null;
  const nth = Math.max(0, paceFor(placeId).slots.indexOf(inRound));
  const garden = GARDEN_BALANCE_ON && placeId === 'garden';
  const gw = ctx.portrait ? GARDEN_WAVES.portrait : GARDEN_WAVES.landscape;
  const later = fastWorld(placeId) ? FAST_CROWDS : SWARM.waves;
  const row: readonly number[] = garden ? gw : ctx.portrait ? later.portrait : later.landscape;
  const full = (garden ? row[nth] : row[Math.min(nth, row.length - 1)]) || 20;
  const openBurst = nth === 0 ? openCount(ctx) : 0;
  const total = ctx.light ? Math.ceil(full * SWARM.lightScale) : full;
  return {
    quota: Math.max(total, openBurst),
    group: SWARM.bunch,
    openBurst,
    minAlive: minAliveFor(ctx),
  };
}

let active: SwarmFlow | null = null;

/** The swarm wave being built is now the one the stage forms its crowds for (null: the plain flow). */
export function setActiveSwarm(s: SwarmFlow | null): void {
  active = s;
}

/** The swarm wave the stage is playing now, or null. */
export function activeSwarm(): SwarmFlow | null {
  return active;
}
