/**
 * The throw whose bomb is landing right now: set by the blaster around each hit it resolves, so the
 * boss, the creatures and the swoopers can read what kind of throw it was without it being threaded
 * through every hit path. Null outside a bolt's hit (a flung body, a knock): the old rules stand.
 */

import { slowBossHp } from '../../../slowgear/slowGear';
import { forcedArms } from '../../../systems/experiments';
import type { ExperimentDef } from '../../../systems/experiments.data';
import { pageSearch } from '../../../systems/testSave';
import type { Shot } from './shotRules';
import { scaledHp } from './shotRules';

/** `?arm=skill:off` (test links) plays the old rules: every throw full, no reload, no guard. */
export const SKILL_ARM: ExperimentDef = { name: 'skill', arms: ['off', 'on'] };

let cached: boolean | null = null;

/** True unless the link forces the skill pass off. */
export function skillOn(): boolean {
  if (cached === null) cached = forcedArms(pageSearch(), [SKILL_ARM])[SKILL_ARM.name] !== 'off';
  return cached;
}

/** Tests: forget the cached arm. */
export function resetSkillArm(on: boolean | null = null): void {
  cached = on;
}

let current: Shot | null = null;

/** The blaster is resolving a hit of a bolt thrown as `shot` (null when it is done). */
export function setCurrentShot(shot: Shot | null | undefined): void {
  current = skillOn() ? (shot ?? null) : null;
}

/** The throw whose bomb is landing now, or null. */
export function currentShot(): Shot | null {
  return current;
}

/** A boss's hit points at journey place `index` with the skill pass (they are counted in full-pull hits). */
export function skillHp(hp: number, index: number): number {
  // A slow device (the slow gears, src/slowgear) fights a shorter boss.
  return slowBossHp(skillOn() ? scaledHp(hp, index) : hp);
}
