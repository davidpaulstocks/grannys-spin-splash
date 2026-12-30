/**
 * HOLD's funnel is retired (2026-12-30, docs/WP1_SYSTEMS_2026-12-30.md): its six names
 * (`hold-on|off/alive-60|180/start`, `hold/dive/start`, `hold/hit/start`) were freed for the next dealt
 * arms. `holdEvent` stays so the director's call sites compile; it sends nothing.
 */

export const HOLD_EVENTS = ['dive', 'hit'] as const;
/** `ko` (every knock-out is `jeop/ko-...` already) and `again` were never sent either. */
export type HoldEvent = (typeof HOLD_EVENTS)[number] | 'ko' | 'again';

/** Says what happened to HOLD; sends nothing (the names are retired). */
export function holdEvent(_what: HoldEvent): void {
  // Retired: no event name is spent on HOLD.
}

/** Kept for the tests that reset every funnel. */
export function resetHoldFunnel(): void {
  // Nothing is remembered.
}
