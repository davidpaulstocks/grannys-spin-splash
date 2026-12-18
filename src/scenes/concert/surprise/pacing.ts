/** The session's one disclosure gate, read against the session's live play clock. */

import { sessionClock } from '../../../systems/sessionClock';
import { DisclosureGate, type DisclosureKind } from './disclosure';

let gate = new DisclosureGate();

/** May `kind` be on screen now? (See `DisclosureGate.allow`.) */
export function pacingAllows(kind: DisclosureKind): boolean {
  return gate.allow(kind, sessionClock.liveMs);
}

/** Starts the gate over (dev tools and tests). */
export function resetPacing(): void {
  gate = new DisclosureGate();
}
