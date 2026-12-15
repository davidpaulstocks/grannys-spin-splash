/** How the jet's look follows the blaster's POWER (pure, unit-tested). */

/** The POWER rating that draws the jet at its plain width. */
const BASE_POWER = 100;
/** Each tenfold of POWER adds this share of width. */
const WIDTH_PER_DECADE = 0.07;
/** The widest the power lift can make a jet. */
const MAX_POWER_WIDTH = 1.5;
/** The bright core's width, as a share of the jet's size, and its opacity. */
export const CORE_SHARE = 0.35;
export const CORE_ALPHA = 0.55;

/** A gentle width multiplier from a blaster's POWER rating: 1 at the pistol, up to 1.5 at the top. */
export function powerWidth(power: number): number {
  const decades = Math.log10(Math.max(BASE_POWER, power) / BASE_POWER);
  return Math.min(MAX_POWER_WIDTH, 1 + WIDTH_PER_DECADE * decades);
}
