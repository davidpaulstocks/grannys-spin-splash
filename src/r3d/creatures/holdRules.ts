/** When a picture is held back for its model (pure, unit-tested; docs/GARDEN_SCARECROW_2026-12-30.md). */

import { featureOn } from '../../systems/featureSwitch';
import { PHONE_PENDING_GIVE_UP_MS } from '../../phone1/phone1.data';
import { phone1On } from '../../phone1/phone1';
import { LOOK_CEILING_MS } from '../../looklock/lookLock.data';
import { PENDING_GIVE_UP_MS, VILLAIN_HOLD_MS, VILLAIN_HOLD_ON } from './creatures.data';

export const bodyHoldOn = (): boolean => featureOn('bodyhold', true);

/** The villain's own hold (`?villainhold=0` where test links work): off, he is held only as long as anyone is. */
export const villainHoldOn = (): boolean => featureOn('villainhold', VILLAIN_HOLD_ON);

/** True while a picture whose model has not stood up yet should be held back (pure over its inputs, unit-tested). */
export function holdsBack(
  bodyKnown: boolean,
  waiting: boolean,
  sinceMs: number,
  on: boolean = bodyHoldOn(),
  giveUpMs: number = giveUp(),
  /** A villain (the Scarecrow and the rest): never shown as a sticker and then a model, so on a phone too he waits for his model for `VILLAIN_HOLD_MS`. */
  villain = false,
  villainHold: boolean = villainHoldOn(),
): boolean {
  const limit = villain && villainHold ? Math.max(giveUpMs, VILLAIN_HOLD_MS) : giveUpMs;
  return on && bodyKnown && waiting && sinceMs < limit;
}

/** How long a picture is held for its model: short on a phone (phone1: the first creature is seen about half a second after the loading screen goes), else the stalled-download limit. */
export function giveUp(
  handheld: boolean = isHandheld(),
  on: boolean = phone1On(),
  lock = false,
): number {
  const usual = handheld && on ? PHONE_PENDING_GIVE_UP_MS : PENDING_GIVE_UP_MS;
  // With the look lock a picture waits for its model as long as the curtain does: no sticker, then a model.
  return lock ? Math.max(usual, LOOK_CEILING_MS) : usual;
}

let handheldNow: boolean | null = null;
/** Asked every frame: read once. */
const isHandheld = (): boolean =>
  (handheldNow ??=
    typeof window !== 'undefined' &&
    (navigator.maxTouchPoints ?? 0) > 0 &&
    (window.matchMedia?.('(pointer: coarse)').matches ?? false));
