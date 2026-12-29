/**
 * The launcher spec the Carnival plays with: `launcherFor` with the page's `pay` arm (`payArm.ts`) and
 * `eng` arm (`engArm.ts`), so the scene's pieces read the arms in one place and the pure rules stay free of them.
 */

import { engOn } from './engArm';
import { withEngine } from './engineRules';
import { launcherFor, type BlasterFacts } from './launcherRules';
import type { LauncherSpec } from './launcher.types';
import { payOn } from './payArm';
import { asOneBomb, oneBombNow } from '../onebomb/onebombRules';

/** Blaster `g`'s launcher as thrown on this page: the payload program when `?arm=pay:on`, its engine's pull when `?arm=eng:on`. */
export function launcherInPlay(g: BlasterFacts): LauncherSpec {
  const l = withEngine(launcherFor(g, payOn()), engOn());
  return oneBombNow() ? asOneBomb(l) : l;
}
