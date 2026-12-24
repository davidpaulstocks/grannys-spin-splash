/**
 * Every number of the upgrade chip (docs/CARNIVAL_ECONOMY_LOOP_STRATEGY.md 5.3; the owner: "you upgrade
 * the gun, it feels different"): at the catch, under the launcher's name, a ring growing round a Mint
 * Green up-arrow, the lightning bolt that stands for POWER, and the POWER number rolling up from the old
 * launcher's to the new one's, then "+N" beside it. No words, no percent sign. Sizes are logical px at
 * the chip's own size (when the name is docked); times are real ms after the catch.
 */

export const CHIP = {
  /** It pops in from this size to 1 over `popMs` (a back ease). */
  popFrom: 0.6,
  popMs: 180,
  /** The ring round the arrow grows from `ringFromPx` to `ringToPx` (radius) over `ringMs`, overshooting a little; the old size stays as a Cloud disc. */
  ringFromPx: 9,
  ringToPx: 16,
  ringMs: 300,
  ringStrokePx: 4,
  /** The arrow hops this high once over `hopMs`. */
  hopPx: 6,
  hopMs: 260,
  /** The number rolls from the old POWER to the new from `rollFromMs`, over `rollMs`. */
  rollFromMs: 120,
  rollMs: 400,
  /** "+N" pops as the roll ends (from `plusPop` times its size over `plusPopMs`), stays `plusMs`, fading over its last `plusFadeMs`. */
  plusMs: 900,
  plusPop: 1.5,
  plusPopMs: 120,
  plusFadeMs: 250,
  /** The plate: its height, side padding, the gaps between its pieces, and its Mint Green rim. */
  plateH: 46,
  padPx: 10,
  gapPx: 6,
  rimPx: 3,
  plateAlpha: 0.78,
  /** Plates are baked in width steps of this many px. */
  stepPx: 16,
  /** The bolt's size, and its Ink outline. */
  boltPx: 26,
  boltOutlinePx: 5,
  /** The arrow's size. */
  arrowPx: 18,
  /** A little under the name's own depth (65): over the play, under the aim's marks. */
  depth: 65.2,
  /** It keeps this far inside the view. */
  edgePx: 8,
} as const;
