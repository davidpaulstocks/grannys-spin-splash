/**
 * The hit cap as pure rules (unit-tested): how many splashes each creature takes before its dramatic
 * exit, how a strong launcher shortens that, how its gold is split between the splashes and the exit,
 * and when a creature that has outstayed the stage leaves by itself. A boss is never capped here.
 */

import { hitsNeeded } from '../rails/swoopRules';
import { hitMax } from '../rapidfire/rapidRules';
import { HIT_CAP } from './hitCap.data';

/** The share of a creature's gold paid across the splashes before its last (the exit pays the rest). */
export const TRICKLE_POOL = 0.4;

/** Splashes a strong launcher takes off a heavy creature: `HIT_CAP.cut` from `HIT_CAP.cutFromStage`, else none. */
export function capCut(stage: number): number {
  return stage >= HIT_CAP.cutFromStage ? HIT_CAP.cut : 0;
}

/**
 * The splashes (shield included) a creature with `hp` hit points and `shield` takes at wave toughness
 * `scale` with a launcher that cuts `cut`: a one-hit creature is always one hit; a heavier one grows
 * with the wave but never past `HIT_CAP.max`, and a cut never takes it below one, nor below its shield
 * and one more.
 */
export function hitCap(hp: number, shield: number, scale = 1, cut = 0): number {
  const s = Math.max(0, Math.floor(shield));
  const body = hp <= 1 ? 1 : Math.ceil(hp * Math.max(0, scale));
  const base = Math.min(hitMax(HIT_CAP.max), Math.max(1, body) + s);
  if (base <= 1) return 1;
  return Math.max(1, s + 1, Math.min(base, base - Math.max(0, cut)));
}

/** The hit points (the splashes on its body, after the shield) a creature is given under `hitCap`. */
export function bodyHits(hp: number, shield: number, scale = 1, cut = 0): number {
  return Math.max(1, hitCap(hp, shield, scale, cut) - Math.max(0, Math.floor(shield)));
}

/** Gold for each splash before the last on a creature worth `gold` that takes `total`, never under `floor`. */
export function trickleGold(gold: number, total: number, floor: number): number {
  if (total <= 1) return floor;
  return Math.max(floor, Math.round((gold * TRICKLE_POOL) / (total - 1)));
}

/** The share of its gold the exit pays: all of it for a one-hit creature, the rest of the pool otherwise. */
export function exitShare(total: number): number {
  return total <= 1 ? 1 : 1 - TRICKLE_POOL;
}

/** Splashes a swooper at journey place `idx` takes to its solo (2, 3 or 4), less a strong launcher's cut, never under one. */
export function swoopCap(idx: number, cut = 0): number {
  return Math.max(1, Math.min(HIT_CAP.max, hitsNeeded(idx)) - Math.max(0, cut));
}

/** Whether a creature `ageS` seconds on the stage has outstayed it (a boss never does). */
export function outstayed(ageS: number, isBoss: boolean): boolean {
  return !isBoss && ageS > HIT_CAP.stageTimeoutS;
}

/** Whether splash number `taken` (1-based, shield splashes counted) of a creature that takes `total` is its last. */
export function isFinal(taken: number, total: number): boolean {
  return taken >= Math.max(1, total);
}

let launcherStage = 0;

/** The launcher in Granny's hands changed: its stage (0 to 3) decides the cut from here on. */
export function setHitCapStage(stage: number): void {
  launcherStage = Math.max(0, Math.floor(stage));
}

/** The cut the launcher in hand gives now. */
export function hitCapCut(): number {
  return capCut(launcherStage);
}
