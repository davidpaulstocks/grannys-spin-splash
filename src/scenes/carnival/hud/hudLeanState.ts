/**
 * The session's HUD arm, in the module and free of the engine (nothing is saved), so pure layouts can ask.
 * Until it is dealt (every unit test, any other scene) the HUD is the full one.
 */

import type { HudArm } from './hudLeanRules';

let arm: HudArm | null = null;

/** Whether this session shows the lean HUD. */
export function hudLean(): boolean {
  return arm === 'lean';
}

/** The dealt arm, or null. */
export const dealtHudArm = (): HudArm | null => arm;

export function setHudArm(a: HudArm | null): void {
  arm = a;
}
