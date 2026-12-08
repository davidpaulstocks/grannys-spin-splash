/**
 * How thick the mist is (pure, unit-tested). It starts exactly at the mist line and never before
 * it: everything on the near side is clear. Past the line it thickens over THIN_AFTER_PX to the
 * thin level (the first locked place and its padlock still show through) and then, over a further
 * DEEP_AFTER_PX, to the deep level (later places are pale shapes). Deep is capped well short of a
 * white-out.
 */

/** From the line to the thin level, in logical px. */
export const MIST_THIN_AFTER_PX = 260;
/** From the thin level to the deep level, in logical px. */
export const MIST_DEEP_AFTER_PX = 500;
/** The band's whole length: the gradient, after which the deep level holds to the map's end. */
export const MIST_BAND_PX = MIST_THIN_AFTER_PX + MIST_DEEP_AFTER_PX;
/** Opacity of Cloud at the thin and the deep levels (deep is at most 70%). */
export const MIST_THIN_ALPHA = 0.35;
export const MIST_DEEP_ALPHA = 0.7;

/** The mist's opacity `beyond` logical px past the line (negative: before it, so none). */
export function mistAlphaAt(beyond: number): number {
  if (beyond <= 0) return 0;
  if (beyond < MIST_THIN_AFTER_PX) return (beyond / MIST_THIN_AFTER_PX) * MIST_THIN_ALPHA;
  if (beyond < MIST_BAND_PX) {
    const t = (beyond - MIST_THIN_AFTER_PX) / MIST_DEEP_AFTER_PX;
    return MIST_THIN_ALPHA + t * (MIST_DEEP_ALPHA - MIST_THIN_ALPHA);
  }
  return MIST_DEEP_ALPHA;
}
