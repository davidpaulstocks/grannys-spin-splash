/**
 * How much a show pays, as one number (the owner, 2026-12-09, after playing: "too many guns won at
 * once after each place... slow money earning as it ruins anticipation to unlock more than one
 * between two places"). Every coin a show pays (the pay ticks, act and time bonuses, padlocks,
 * bows, visitors, Dry-lings, Frenzy taps, and the chest and map coins that follow from them) is
 * multiplied by it, once, by scaling the coin boost of the blaster the show is played with and the
 * boost the economy model uses.
 */

import type { GunDef } from '../../entities/gun/gun.types';

/** The share of the earlier pay a show now pays. */
export const PAY_SCALE = 0.6;

/** `gun` as a show pays with it: its coin boost scaled by `PAY_SCALE` (nothing else changes). */
export function payScaledGun(gun: GunDef): GunDef {
  return { ...gun, coinBoost: gun.coinBoost * PAY_SCALE };
}
