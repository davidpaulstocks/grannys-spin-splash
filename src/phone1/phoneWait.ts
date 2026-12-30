/** How long the first scene waits for the 3D (pure rule, unit-tested; the live facts are read by `waitMs`). */

import { tierNow } from '../r3d/quality/tierNow';
import type { Tier } from '../r3d/quality/quality.data';
import { PHONE_WAIT } from './phone1.data';
import { phone1On } from './phone1';

/** `usual`, or the short phone wait: only a handheld that does not start at the full tier waits less. */
export function waitFor(
  usual: number,
  short: number,
  handheld: boolean,
  tier: Tier,
  on: boolean,
): number {
  return on && handheld && tier !== 'full' ? Math.min(usual, short) : usual;
}

let handheldNow: boolean | null = null;
const isHandheld = (): boolean =>
  (handheldNow ??=
    typeof window !== 'undefined' &&
    (navigator.maxTouchPoints ?? 0) > 0 &&
    (window.matchMedia?.('(pointer: coarse)').matches ?? false));

/** How long the scene waits for the backstage 3D, ms. */
export const backstageWaitMs = (usual: number): number =>
  waitFor(usual, PHONE_WAIT.backstageMs, isHandheld(), tierNow(), phone1On());

/** How long the loading screen waits for the launcher to be in Granny's hands, ms. */
export const liftWaitMs = (usual: number): number =>
  waitFor(usual, PHONE_WAIT.liftMs, isHandheld(), tierNow(), phone1On());
