/**
 * A splash that does not finish its target, as pure rules (unit-tested): every one must visibly pay.
 * The recoil grows splash by splash, the picture gets wetter, a note climbs, a share of the gold is
 * handed over each time and a row of drops fills; the last splash is a send-off sized by how much
 * work the target was. Nothing here ever makes a target tougher.
 */

import type { Reaction } from '../reactions.data';
import { SOAK_HIT_GOLD } from '../splash.data';
import type { BehaviourId, TargetKind } from '../targets.data';
import { BONK, PIPS, SENDOFF, SOAK } from './soak.data';
import { bigSlamOn, giantHits } from '../bigslam/bigSlamRules';
import { bodyHits, exitShare, trickleGold } from '../hitcap/hitCapRules';

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

/**
 * The hit points a target is given: the hit cap's (`hitcap/hitCapRules.ts`): one-hit creatures stay
 * one hit, heavier ones grow with the wave but never past `HIT_CAP.max` splashes (shield included),
 * one fewer with a strong launcher (`cut`). Every kind, giants included, is capped the same.
 */
export function capHp(
  hp: number,
  scale: number,
  shield: number,
  kind: TargetKind,
  cut = 0,
): number {
  const n = bodyHits(hp, shield, scale, cut);
  // Big slam: a giant (a boss is given its hit points elsewhere) takes 2 or 3 splashes, not 4.
  return kind === 'giant' && bigSlamOn() ? giantHits(n, cut) : n;
}

/** How wet a target is after `taken` of `total` splashes: 0 dry, 1 when one more sends it off. */
export function soakShare(taken: number, total: number): number {
  return total <= 1 ? 1 : clamp(taken / (total - 1), 0, 1);
}

/** The multiple on the recoil's force for splash number `taken` of `total`: 1 for a one-hit target, growing to `boostMax`. */
export function hitBoost(taken: number, total: number): number {
  return total <= 1 ? 1 : 1 + (SOAK.boostMax - 1) * soakShare(taken, total);
}

/** Gold for one splash that does not finish a target worth `base` needing `total`: an even share of the pool, never under a soak's. */
export function softGold(base: number, total: number): number {
  return trickleGold(base, total, SOAK_HIT_GOLD);
}

/** The share of its gold a target's send-off pays: all of it for a one-hit target, the rest of the pool otherwise. */
export function finalShare(total: number): number {
  return exitShare(total);
}

/** The step of the note ladder (0 to `steps` - 1) for splash `taken` of `total`: it only ever climbs, and the send-off is the top. */
export function bonkStep(taken: number, total: number, steps: number = BONK.steps): number {
  if (taken >= total) return steps - 1;
  if (total <= steps) return clamp(taken - 1, 0, steps - 2);
  return clamp(Math.round(((taken - 1) / (total - 1)) * (steps - 1)), 0, steps - 2);
}

/** A ladder of `steps` MIDI notes climbing through the chord `pitches`, from the first tone at or above `floor`. */
export function bonkLadder(pitches: readonly number[], floor: number, steps: number): number[] {
  const classes = [
    ...new Set((pitches.length > 0 ? pitches : [0, 4, 7]).map((p) => ((p % 12) + 12) % 12)),
  ];
  const out: number[] = [];
  for (let m = floor; out.length < steps && m < floor + 60; m++)
    if (classes.includes(m % 12)) out.push(m);
  return out;
}

/** How many drops the row under a target of `total` splashes has (2 to 5). */
export function pipCount(total: number): number {
  return clamp(total, PIPS.min, PIPS.max);
}

/** How full drop `i` of `pips` is (0 to 1) after `taken` of `total` splashes; the row is full exactly at the send-off. */
export function pipFill(i: number, taken: number, total: number, pips: number): number {
  return clamp((taken * pips) / Math.max(1, total) - i, 0, 1);
}

const mix = (a: number, b: number, k: number): number => Math.round(a + (b - a) * k);

/** The wet look at `share` (0 dry to 1 soaked through): the tint over the picture, how much it sags, the seconds between drips. */
export function wetLook(share: number): { tint: number; droop: number; dripEveryS: number } {
  const k = clamp(share, 0, 1);
  const w = SOAK.wetTint;
  const tint =
    (mix(255, (w >> 16) & 255, k) << 16) |
    (mix(255, (w >> 8) & 255, k) << 8) |
    mix(255, w & 255, k);
  return {
    tint,
    droop: SOAK.droop * k,
    dripEveryS: SOAK.dripSlowS + (SOAK.dripFastS - SOAK.dripSlowS) * k,
  };
}

/** Extra droplets one splash throws off a target this wet. */
export function soakDrops(share: number, low: boolean): number {
  const n = Math.round(SOAK.dropsMin + (SOAK.dropsMax - SOAK.dropsMin) * clamp(share, 0, 1));
  return low ? Math.ceil(n / 2) : n;
}

export interface SendOff {
  /** The exit it takes, or null to keep its own (a treat spills its coins). */
  readonly reaction: Reaction | null;
  /** 0 a two-splash titch, 1 the heaviest thing on the wall. */
  readonly weight: number;
  readonly spinMul: number;
  readonly stars: number;
  readonly ring: number;
  readonly drops: number;
  readonly stopMs: number;
  readonly bigKick: boolean;
}

/** The send-off of a target that took `total` splashes: a cork for one that sat still, a whirl off the stage for the rest; bigger the heavier it was. */
export function sendOffFor(
  total: number,
  size: number,
  kind: TargetKind,
  behaviour: BehaviourId,
  low: boolean,
): SendOff {
  const hits = clamp((total - 2) / (SENDOFF.hitsFull - 2), 0, 1);
  const big = clamp((size - SENDOFF.sizeMin) / (SENDOFF.sizeMax - SENDOFF.sizeMin), 0, 1);
  const weight = hits * SENDOFF.hitsShare + big * (1 - SENDOFF.hitsShare);
  const at = (a: number, b: number): number => a + (b - a) * weight;
  const part = (n: number): number => (low ? Math.ceil(n / 2) : Math.round(n));
  return {
    reaction: kind === 'treat' ? null : behaviour === 'anchor' ? 'popup' : 'spinfly',
    weight,
    spinMul: SENDOFF.spinLight + (SENDOFF.spinHeavy - SENDOFF.spinLight) * big,
    stars: part(at(SENDOFF.starsMin, SENDOFF.starsMax)),
    ring: at(SENDOFF.ringMin, SENDOFF.ringMax),
    drops: part(at(SENDOFF.dropsMin, SENDOFF.dropsMax)),
    stopMs: Math.round(at(SENDOFF.stopMinMs, SENDOFF.stopMaxMs) * (low ? SENDOFF.lowShare : 1)),
    bigKick: weight >= SENDOFF.bigKickFrom,
  };
}

/** The targets a player landing `perS` clean splashes a second is still splashing after `limitS` (id and seconds), at wave scale `scale`. */
export function outstayers(
  defs: readonly { id: string; hp: number; shield: number; kind: TargetKind; boss?: true }[],
  perS: number,
  limitS: number,
  scale = 1,
  capped = true,
): { id: string; seconds: number }[] {
  return defs
    .filter((d) => !d.boss && d.kind !== 'singer')
    .map((d) => {
      const hp = capped
        ? capHp(d.hp, scale, d.shield, d.kind)
        : Math.max(1, Math.ceil(d.hp * scale));
      return { id: d.id, seconds: (hp + d.shield) / perS };
    })
    .filter((r) => r.seconds > limitS);
}
