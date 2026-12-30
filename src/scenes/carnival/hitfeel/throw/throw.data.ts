/** The throw and the touch (docs/COMBAT_FEEL_2026-12-30.md, 5.1 and U10): what a finger going down does, the kick of the release and the look of the bomb in the air. Times are real ms, lengths px. */

/** The kill switch; `?bombfeel=0` in a test link does the same for one page load. */
export const BOMBFEEL_ON = true;
export const BOMBFEEL_PARAM = 'bombfeel';

/** Fewer marks while the sling is pulled: only the arc, the landing spot and the lock's brackets (`?marks=lean`). Off until the owner has seen both. */
export const MARKS_LEAN_ON = false;

/** A finger goes down: the launcher sinks into the hands at once and comes back up; the creature a tap would take is bracketed. */
export const GRIP = {
  px: 6,
  holdMs: 50,
  ms: 170,
  bracketMs: 66,
  bracketDepth: 66.5,
  /** Its brackets stand this much outside the body, and their arms are this share of it. */
  bracketOut: 1.12,
  bracketArm: 0.42,
} as const;

/** The release: the launcher is knocked back, comes past its place and settles. */
export const KICK = { px: 16, tap: 0.6, inMs: 34, outMs: 120, restMs: 230, past: 0.28 } as const;

/** The painted burst at the fork: its three pictures, one after the other. It starts `upPx` along the throw, over the launcher's head, as the bomb comes past it. */
export const MUZZLE = {
  frameMs: 40,
  delayMs: 34,
  upPx: 78,
  wide: 290,
  tapWide: 220,
  alpha: 0.95,
  depth: 46,
} as const;

/** The bomb is never drawn narrower than this on the glass, css px. */
export const LEAST_WIDE_CSS = 22;
/** The drawn size grows with the hit size to this power (it was 0.55), so a full pull is a bomb half as big again as a light one. */
export const SIZE_POWER = 0.76;

/** Drops that fall off the bomb and wet the lawn under it (the full feel only). */
export const FALLING = {
  drops: 4,
  /** The shares of the way they leave between. */
  from: 0.18,
  to: 0.82,
  size: 0.3,
  gravity: 1500,
  wetMs: 1000,
  wetWide: 46,
  wetAlpha: 0.5,
  pool: 8,
} as const;
