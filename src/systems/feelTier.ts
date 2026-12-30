/**
 * How much of a hit's feel this session draws: `full`, `lite` or `min`, by the frame rate measured
 * (`tierNow()` and the frame-time watch) and not by whether the screen can be touched, so an iPhone
 * that runs well gets what a computer gets (docs/COMBAT_FEEL_2026-12-30.md, U3). `?feel=full|lite|min`
 * holds one in a test link; `?feeltier=0` brings the old rule back (every touchscreen is light).
 */

import { LOW_POWER } from '../config';
import { tierNow } from '../r3d/quality/tierNow';
import type { Tier } from '../r3d/quality/quality.data';
import { featureOn } from './featureSwitch';
import { TEST_LINKS_ENABLED, pageSearch } from './testSave';

/** The kill switch. */
export const FEEL_TIER_ON = true;

export type FeelTier = 'full' | 'lite' | 'min';

const NAMES: readonly string[] = ['full', 'lite', 'min'];

/** The feel for a picture tier (pure): a session the frame-time watch has switched to light is never full. */
export function feelFor(tier: Tier, tripped: boolean): FeelTier {
  if (tier === 'reduced' || tier === 'flat') return 'min';
  return tier === 'mid' || tripped ? 'lite' : 'full';
}

/** The tier a test link holds, or null (pure over its inputs). */
export function heldFeel(search: string, links: boolean): FeelTier | null {
  const v = links ? new URLSearchParams(search).get('feel') : null;
  return v !== null && NAMES.includes(v) ? (v as FeelTier) : null;
}

/** The link's words are read once: these are asked for many times a frame. */
let on: boolean | null = null;
let held: FeelTier | null | undefined;
let tripped = false;

export const feelTierOn = (): boolean => (on ??= featureOn('feeltier', FEEL_TIER_ON));

export function feelTier(): FeelTier {
  if (!feelTierOn()) return LOW_POWER || tripped ? 'lite' : 'full';
  if (held === undefined) held = heldFeel(pageSearch(), TEST_LINKS_ENABLED);
  return held ?? feelFor(tierNow(), tripped);
}

/** True where a hit's show is the lighter one. With the switch off, a touchscreen, as it always was. */
export const lowFeel = (): boolean => (feelTierOn() ? feelTier() !== 'full' : LOW_POWER);

/** True once the frame-time watch has switched the light mode on. */
export const lightTripped = (): boolean => tripped;

/** Switches the light mode on for the session (the frame-time watch; a test). */
export function tripLightFx(yes = true): void {
  tripped = yes;
}
