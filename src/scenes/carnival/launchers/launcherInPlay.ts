/**
 * The launcher spec the Carnival plays with: `launcherFor` with the page's `pay` arm (`payArm.ts`), so
 * the scene's pieces read the arm in one place and the pure rules stay free of it.
 */

import { launcherFor, type BlasterFacts } from './launcherRules';
import type { LauncherSpec } from './launcher.types';
import { payOn } from './payArm';

/** Blaster `g`'s launcher as thrown on this page: with the payload program when `?arm=pay:on`. */
export function launcherInPlay(g: BlasterFacts): LauncherSpec {
  return launcherFor(g, payOn());
}
