/** Puts the buy bar's shown buttons through the disclosure gate (pure over its `allow`). */

import type { BuyBarShown } from '../concertRules';
import type { DisclosureKind } from './disclosure';

/** `shown`, with each button that has not appeared yet held back until the gate lets it in. */
export function pacedShown(
  shown: BuyBarShown,
  allow: (kind: DisclosureKind) => boolean,
): BuyBarShown {
  const musician = shown.musician && allow('seat');
  const blaster = shown.blaster && allow('blaster');
  const helper = shown.helper && allow('helper');
  return { musician, blaster, helper };
}
