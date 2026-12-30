/**
 * The dash chest (docs/GARDEN_NEARFLOOR_CHEST_2026-12-30.md). The owner: "a treasure chest as a reward... something you
 * hit once, something that moves across the screen, or appears for a while with a countdown". It slides across the
 * lawn's far half in `lifeMs`, a ring around it shrinking as the time runs out, and one hit opens it. No shelf.
 * Kill switch: `?chestdash=0` (test links) or `CLARITY_FEATURES.chestdash`: the three-hit chest as it was.
 */

export const CHEST_DASH = {
  /** How long it is out, ms: it crosses the whole view in this, and is gone at the end. */
  lifeMs: 7_000,
  /** Its height in the view when there is no lawn to read (shares; sideways, upright): above the near floor, so a thumb never has to be delicate. */
  y: { wide: 0.3, tall: 0.3 },
  /** On the lawn it travels at this share of the way up it (0 near, 1 the fence's foot), feet-line; its middle half its height above. */
  lawnRow: 0.7,
  /** How far it bobs as it goes, px, and how fast (rad/s). */
  bobPx: 12,
  bobRate: 5,
  /** Its hit circle, times its height (it moves, so a bit kinder than the standing one). */
  hitShare: 1.05,
  /** The countdown ring's radius, in chest heights, at the start and at the end. */
  ring: { from: 2.5, to: 0.9 },
  /** The ring flashes for this long at the end, ms, and fades the chest out in the last `fadeMs`. */
  flashMs: 2_000,
  fadeMs: 250,
  /** The ring's stroke, px of the baked ring (radius 100). */
  ringStroke: 9,
} as const;

/** Radius of the baked ring picture, px. */
export const RING_PX = 100;
