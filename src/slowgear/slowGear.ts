/**
 * The slow gears at run time (docs/LOOKSWAP_2026-12-31.md). A phone that stays slow is moved down one gear at a time, only at a
 * safe moment (the world changes, a new wave begins), through cheaper settings that never change whether a world looks 2D or 3D.
 * `?slowgear=0` (test links) and `SLOW_GEAR_ON` switch it off.
 */

import { featureOn } from '../systems/featureSwitch';
import { setDebugHook } from '../utils/debugHook';
import { GEAR_KEY, MAX_GEAR, SLOW_GEAR_ON, type GearSettings } from './gear.data';
import { clampGear, gearAt, gearBossHp, plateFrames } from './gearRules';

let level: number | null = null;
let wanted = false;
const listeners: ((g: GearSettings, level: number) => void)[] = [];

export const slowGearOn = (): boolean => featureOn('slowgear', SLOW_GEAR_ON);

function recall(): number {
  try {
    return clampGear(Number(sessionStorage.getItem(GEAR_KEY) ?? 0));
  } catch {
    return 0;
  }
}

/** The gear now (0 with the switch off). */
export function gearNow(): number {
  if (!slowGearOn()) return 0;
  level ??= recall();
  return level;
}

/** The settings of the gear now. */
export const gearSettingsNow = (): GearSettings => gearAt(gearNow());

/** Called when a gear is engaged (the canvas refits, the light mode trips): returns the way to stop listening. */
export function onGear(fn: (g: GearSettings, level: number) => void): () => void {
  listeners.push(fn);
  return () => void listeners.splice(listeners.indexOf(fn) >>> 0, 1);
}

function engage(next: number): boolean {
  const from = gearNow();
  const to = clampGear(next);
  if (to <= from) return false;
  level = to;
  try {
    sessionStorage.setItem(GEAR_KEY, String(to));
  } catch {
    // Remembered by the page alone.
  }
  console.info(`[gear] ${from} to ${to}`);
  const g = gearAt(to);
  for (const fn of [...listeners]) fn(g, to);
  return true;
}

/** The watch asks for one gear lower: kept until a safe moment (`gearSafe`). */
export function gearWanted(): void {
  if (slowGearOn() && gearNow() < MAX_GEAR) wanted = true;
}

/** Whether a step is waiting for a safe moment. */
export const gearPending = (): boolean => wanted;

/** A safe moment (a world has been built, a wave begins): the waiting step, if any, is taken. True when a gear was engaged. */
export function gearSafe(): boolean {
  if (!wanted) return false;
  wanted = false;
  return engage(gearNow() + 1);
}

/** A crawl: `steps` gears lower now (nothing a gear changes is the look). */
export function gearCrawl(steps = 1): boolean {
  wanted = false;
  return slowGearOn() && engage(gearNow() + steps);
}

/** The boss's hit points in this gear. */
export const slowBossHp = (hp: number): number => gearBossHp(hp, gearNow());

/** The frames a plate repaint waits in this gear. */
export const slowPlateFrames = (frames: number): number => plateFrames(frames, gearNow());

/** Forgets the session (tests). */
export function resetGear(): void {
  level = null;
  wanted = false;
  listeners.length = 0;
  try {
    sessionStorage.removeItem(GEAR_KEY);
  } catch {
    // Nothing was kept.
  }
}

setDebugHook('__slowGear', () => ({ gear: gearNow(), pending: wanted }));
