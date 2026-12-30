/** When a picture is held back for its model (pure, unit-tested; docs/GARDEN_SCARECROW_2026-12-30.md). */

import { featureOn } from '../../systems/featureSwitch';
import { PHONE_PENDING_GIVE_UP_MS } from '../../phone1/phone1.data';
import { phone1On } from '../../phone1/phone1';
import { PENDING_GIVE_UP_MS } from './creatures.data';

export const bodyHoldOn = (): boolean => featureOn('bodyhold', true);

/** True while a picture whose model has not stood up yet should be held back (pure over its inputs, unit-tested). */
export function holdsBack(
  bodyKnown: boolean,
  waiting: boolean,
  sinceMs: number,
  on: boolean = bodyHoldOn(),
  giveUpMs: number = giveUp(),
): boolean {
  return on && bodyKnown && waiting && sinceMs < giveUpMs;
}

/** How long a picture is held for its model: short on a phone (phone1: the first creature is seen about half a second after the loading screen goes), else the stalled-download limit. */
export function giveUp(handheld: boolean = isHandheld(), on: boolean = phone1On()): number {
  return handheld && on ? PHONE_PENDING_GIVE_UP_MS : PENDING_GIVE_UP_MS;
}

let handheldNow: boolean | null = null;
/** Asked every frame: read once. */
const isHandheld = (): boolean =>
  (handheldNow ??=
    typeof window !== 'undefined' &&
    (navigator.maxTouchPoints ?? 0) > 0 &&
    (window.matchMedia?.('(pointer: coarse)').matches ?? false));
