/**
 * The session's level, held in the module so it survives the scene's restart at each world and at a
 * retry (nothing is written to the save). `xp` is the pops counted; `level` is the level whose
 * power-up has been given (its moment played); a level earned but not yet given waits for an open stage.
 * The getters are what the shot, the reload, the chain and the wave read; with `LEVEL_ON` false
 * they give level one's numbers and the old tier rule.
 */

import { POWER_CHAIN_TIERS } from '../power.data';
import { powerTier, tierSpec } from '../powerRules';
import { LEVEL_ON, LEVEL_ONE, type LevelPower } from './level.data';
import { levelOf, liftTier, mergedSpec, powerAt, quotaAt, type TierSpec } from './levelRules';

let _xp = 0;
let _level = 1;
let _power: LevelPower = LEVEL_ONE;

/** Pops counted this session. */
export function levelXp(): number {
  return _xp;
}

/** The level whose power is held. */
export function levelNow(): number {
  return _level;
}

/** The level the pops have earned (one more than `levelNow` while a level-up waits). */
export function levelEarned(): number {
  return levelOf(_xp);
}

/** Counts `n` of the player's own pops. */
export function addLevelXp(n: number): void {
  if (LEVEL_ON && n > 0) _xp += n;
}

/** Gives the next level's power-up (its moment is playing); returns the new level. */
export function giveLevel(): number {
  _level++;
  _power = powerAt(_level);
  return _level;
}

/** The power held (level one's when LEVEL is off). */
export function levelPower(): LevelPower {
  return LEVEL_ON ? _power : LEVEL_ONE;
}

/** The scene host's power tier: under LEVEL the lend's or a long chain's lift only; else the old rule. */
export function hostTier(lendTier: number, chain: number, runMs: number): number {
  if (!LEVEL_ON) return Math.max(lendTier, powerTier(chain, runMs));
  return liftTier(lendTier, POWER_CHAIN_TIERS.filter((c) => chain >= c).length);
}

/** A shot's spec at power tier `tier`: the level's floor under it (the plain tier with LEVEL off). */
export function shotSpec(tier: number): TierSpec {
  const t = tierSpec(tier);
  return LEVEL_ON ? mergedSpec(_power, t) : t;
}

/** The reload's scale. */
export function levelReload(): number {
  return levelPower().reload;
}

/** The chain's reach scale and extra links. */
export function levelReach(): number {
  return levelPower().reachMul;
}

export function levelCapBonus(): number {
  return levelPower().capBonus;
}

/** A wave's quota with the level's fuller wall. */
export function levelQuota(quota: number): number {
  return LEVEL_ON ? quotaAt(quota, _level) : quota;
}

/** Sets the session's level (tests and the debug hook). */
export function setLevelState(xp: number, level: number): void {
  _xp = Math.max(0, xp);
  _level = Math.max(1, Math.floor(level));
  _power = powerAt(_level);
}

/** Forgets the session's level (tests). */
export function resetLevel(): void {
  setLevelState(0, 1);
}
