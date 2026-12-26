/**
 * The pull hand comes back (playtest of build 25f: half the phone players left in the first 30 s, most of
 * them while still playing). On a first-ever player's first world, inside its first `windowMs`, once they
 * have thrown at least once, a pause of `idleMs` with no throw brings the hint hand back for `showMs`
 * (gone at the next throw), at most once each `everyMs`. Nothing else changes. `NUDGE_ON = false` turns it off.
 */

export const NUDGE_ON = true;

export const NUDGE = {
  windowMs: 30000,
  idleMs: 3000,
  showMs: 2200,
  everyMs: 6000,
} as const;
