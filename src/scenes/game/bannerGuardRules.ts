/** How long a stage banner may live before the guard removes it (pure, unit-tested). */

/** How long past the window a banner may live before the guard removes it, ms. */
export const BANNER_GUARD_GRACE_MS = 500;

/** Real milliseconds after which the banner of a window `windowMs` long must be gone. */
export function bannerGuardMs(windowMs: number, bannerMs: number): number {
  return Math.max(windowMs, bannerMs) + BANNER_GUARD_GRACE_MS;
}
