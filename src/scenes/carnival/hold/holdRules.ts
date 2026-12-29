/** Pure rules of HOLD THE LINE (unit-tested): the arm's deal, who may dive and when, the pace, the warning, and the balance model. */

import { DIVE_S } from '../ammo/ammoRules';
import { throwsIn, type PlayerModel } from '../shooters/shooterRules';
import { MERCY_S } from '../shooters/shooters.data';
import { CALM_HOLD } from '../calm/calm.data';
import { calmNow } from '../calm/calmRules';
import { oneTier } from '../onebomb/onebombRules';
import type { TargetKind } from '../targets.data';
import {
  HOLD_SHARE,
  HOLD_TIERS,
  MIN_WARNING_S,
  NEWCOMER_FROM_WAVE,
  PACE,
  type HoldTier,
} from './hold.data';

export type HoldArm = 'off' | 'on';

/** Deals the arm. */
export function dealHold(rng: () => number): HoldArm {
  return rng() < HOLD_SHARE ? 'on' : 'off';
}

/** The session's arm: the kill switch first, then a forced link, else the deal. */
export function resolveHoldArm(
  killSwitch: boolean,
  forced: string | undefined,
  deal: () => HoldArm,
): HoldArm {
  if (!killSwitch) return 'off';
  if (forced === 'on' || forced === 'off') return forced;
  return deal();
}

/** The tier of world number `world` (1-based; past the table, its last row). */
export function holdTier(world: number): HoldTier {
  const row = HOLD_TIERS.find((t) => world <= t.upTo) ?? (HOLD_TIERS.at(-1) as HoldTier);
  if (!calmNow()) return row;
  return oneTier({ ...row, sessionFromS: CALM_HOLD.sessionFromS, gapS: CALM_HOLD.gapS });
}

/** What a creature that got away was. */
export interface Escaper {
  readonly kind: TargetKind;
  readonly boss: boolean;
  /** It rode an instrument. */
  readonly hosted: boolean;
  /** It belongs to a set piece or a big moment (its own moves, or a picture drawn in code). */
  readonly setPiece: boolean;
}

/** Whether such a creature may ever come back: the ordinary ones only. */
export function canDive(e: Escaper): boolean {
  if (e.boss || e.hosted || e.setPiece) return false;
  return e.kind === 'plain' || e.kind === 'baddie' || e.kind === 'thief';
}

/** What the director reads of the game. */
export interface HoldView {
  readonly world: number;
  /** The wave of the place, 1-based. */
  readonly wave: number;
  /** The first-ever opening ran this session. */
  readonly newcomer: boolean;
  readonly sessionS: number;
  readonly placeS: number;
  readonly inWaves: boolean;
  readonly bossNear: boolean;
  /** The cage, the opening or a hand-over holds the stage. */
  readonly stageHeld: boolean;
  /** A knock-out, a pick or a level-up's wash. */
  readonly held: boolean;
  readonly playing: boolean;
}

/** Whether a dive may begin at all now. */
export function divesAllowed(v: HoldView, tier: HoldTier): boolean {
  if (!v.playing || v.held || v.stageHeld || v.bossNear || !v.inWaves) return false;
  if (v.world === 1 && v.newcomer && v.wave < NEWCOMER_FROM_WAVE) return false;
  return v.sessionS >= tier.sessionFromS && v.placeS >= tier.placeFromS;
}

/** The dive budget. */
export interface DiveState {
  /** On their way now: waiting to come back, or in the air. */
  readonly inAir: number;
  /** When the last one began, s (on `nowS`'s clock). */
  readonly lastS: number;
}

/** Whether the budget has room for a dive now: the number in the air, and the gap since the last. */
export function hasRoom(s: DiveState, nowS: number, tier: HoldTier, pace: number): boolean {
  return s.inAir < tier.maxInAir && nowS - s.lastS >= tier.gapS / pace;
}

/** Whether a creature is one of the share that dive (rolled once for each). */
export function wantsDive(tier: HoldTier, pace: number, rng: () => number): boolean {
  return rng() < Math.min(1, tier.share * pace);
}

/** Whether the creature that has just got away dives: room, the gap since the last, then the tier's share. */
export function mayDive(
  s: DiveState,
  nowS: number,
  tier: HoldTier,
  pace: number,
  rng: () => number,
): boolean {
  return hasRoom(s, nowS, tier, pace) && wantsDive(tier, pace, rng);
}

/** The landing warning of a dive that takes `flightS` at pace 1, s: never under the floor. */
export function diveWarning(flightS: number, pace: number): number {
  return Math.max(MIN_WARNING_S, flightS / pace - DIVE_S);
}

export type PaceEvent = 'clean' | 'heart' | 'restart';

/** The pace after `e`: a wave held clean, a heart lost, or a place begun again. */
export function stepPace(pace: number, e: PaceEvent): number {
  if (e === 'restart') return PACE.restart;
  return clampPace(pace + PACE[e]);
}

/** Keeps a pace inside its limits. */
export function clampPace(pace: number): number {
  return Math.min(PACE.max, Math.max(PACE.min, pace));
}

export interface HoldSim {
  readonly dives: number;
  readonly hearts: number;
}

/**
 * The balance model: creatures get away every `escapeEveryS`; those that dive are thrown at from the
 * player's reaction to the last 0.2 s before the hands; one that lands takes a heart unless Granny is
 * still blinking.
 */
export function simulateHold(
  tier: HoldTier,
  pace: number,
  p: PlayerModel,
  escapeEveryS: number,
  seconds: number,
  rng: () => number,
): HoldSim {
  const lands: number[] = [];
  let last = -1e9;
  let dives = 0;
  let hearts = 0;
  let lastLoss = -1e9;
  const flight = diveWarning(tier.flightS, pace) + DIVE_S;
  for (let t = 0; t < seconds; t += escapeEveryS) {
    const inAir = lands.filter((l) => l > t).length;
    if (!mayDive({ inAir, lastS: last }, t, tier, pace, rng)) continue;
    last = t;
    dives++;
    lands.push(t + flight);
    let popped = false;
    for (let i = throwsIn(flight - 0.2, p); i > 0 && !popped; i--) popped = rng() < p.hitRate;
    if (popped || t + flight - lastLoss < MERCY_S) continue;
    lastLoss = t + flight;
    hearts++;
  }
  return { dives, hearts };
}
