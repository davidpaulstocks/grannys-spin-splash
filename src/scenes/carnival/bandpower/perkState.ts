/**
 * The perks of the band on stage now, read by the few rules they change (the chain's reach, the pay, the
 * slow-mo after a PERFECT, the shield knocked aside). Set when a world starts, cleared when it stops; with
 * nothing set (tests, the old game, `BANDPOWER_ON` false) every getter gives the plain number.
 */

import { NO_PERKS, type Perks } from './bandPowerRules';

let perks: Perks = NO_PERKS;

export function setBandPerks(p: Perks | null): void {
  perks = p ?? NO_PERKS;
}

export function bandPerks(): Perks {
  return perks;
}

/** Percussion: the chain splash's reach multiple. */
export function bandReachMul(): number {
  return perks.reachMul;
}

/** Keys: the pay multiple. */
export function bandPayMul(): number {
  return perks.payMul;
}

/** Strings: the PERFECT slow-mo's multiple. */
export function bandSlowMoMul(): number {
  return perks.slowMoMul;
}

/** Brass: extra ms the boss's shield stays knocked aside. */
export function bandShieldOpenMs(): number {
  return perks.shieldOpenMs;
}
