/**
 * The bus ride's ad gate: a commercial break between places from the second ride on (the first
 * ride never asks), with the sound muted for it. Poki decides whether an ad actually shows; this
 * only asks, at a natural stop, and never from a timer of ours. An ad failure never holds the ride.
 */

import type { AdHooks } from '../../systems/AdManager';

/** The slice of AdManager the ride needs (a structural type so tests can pass a fake). */
export interface RideAds {
  shouldShowCommercialBreak(): boolean;
  playCommercialBreak(hooks?: AdHooks): Promise<void>;
  recordRunCompleted(): void;
}

/** Counts this ride, asks for the break when it is due, and resolves when the next place may start. */
export async function takeRide(ads: RideAds, hooks: AdHooks): Promise<void> {
  const due = ads.shouldShowCommercialBreak();
  ads.recordRunCompleted();
  if (!due) return;
  try {
    await ads.playCommercialBreak(hooks);
  } catch {
    // A failed ad must never stop the ride.
  }
}
