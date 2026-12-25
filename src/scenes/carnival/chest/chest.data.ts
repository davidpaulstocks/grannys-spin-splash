/**
 * One launcher a place, out of his chest (docs/UPLIFT2_2026-12-25.md, bet 2, package `fp-chest`). In the
 * first `places` places the next launcher's bar reaches one third and two thirds at the padlocks and fills
 * only at the villain's fall; his chest shakes three times and bursts, the launcher rises out of it and
 * flies into Granny's hands, and her first shot with it frees the singer. From the second place two
 * cards rise out of the chest instead (PICK). Every number and the kill switch live here.
 */

/** Kill switch: false gives build 25b's hand-overs exactly (padlocks top up to the full price). */
export const CHEST_ON = true;

/** The places (journey order, the Garden first) whose launcher comes out of the villain's chest. */
export const CHEST_PLACES = 3;

/** The bar's share of the next launcher's price each padlock lifts it to at least (the third pays no top-up). */
export const CHEST_SHARES: readonly number[] = [1 / 3, 2 / 3];

/** Before the villain falls the bar never shows more than this share (the player's own coins can put it there). */
export const CHEST_CAP = 0.92;

/** The opening, ms from the moment the spilled chest snaps shut (the villain's fall is over). */
export const OPENING = {
  /** The chest snaps shut and settles. */
  snapMs: 120,
  /** Three shakes, each this long, each bigger. */
  shakeMs: 300,
  shakes: 3,
  /** Each shake's sideways throw, px at 414 logical px wide (scaled with the view's width, never below). */
  shakePx: [6, 10, 16] as readonly number[],
  /** The band's `combo` taps on each shake (rising). */
  shakeNotes: [1, 3, 5] as readonly number[],
  /** The burst: a white flash this long, a hit-stop this long. */
  flashMs: 80,
  hitStopMs: 110,
  /** The launcher rises out of the chest over this long, hangs, and starts its flight at `flyAtMs` after the burst. */
  popMs: 320,
  flyAtMs: 820,
  flyMs: 450,
  /** A press from this long after the snap jumps to the burst (and once the launcher is up, sends it on). */
  skipFromMs: 120,
  /** The lid flies off over this long. */
  lidMs: 620,
  /** The name fades in this long after the burst, under the picture. */
  nameInMs: 180,
} as const;

/** How big things are: the chest (share of its spill size), the launcher held up (share of the view's width). */
export const CHEST_LOOK = {
  chestScale: 1.4,
  heldShare: { portrait: 0.5, landscape: 0.25 },
  /** The launcher hangs this share of the chest's height above the chest's middle. */
  heldAbove: 1.55,
  /** The light leaking from the lid: the rays' size at each shake, a share of the chest's height. */
  leak: [0.9, 1.25, 1.7] as readonly number[],
  /** The name's gap under the picture, px. */
  nameGapPx: 18,
  /** Depths: the chest, the flash. The launcher's own show goes over the chest. */
  depth: 96,
  flashDepth: 9500,
  showDepth: 99,
} as const;

/** The singer's cage waits for the opening; once the new launcher lands, her first shot frees the singer. */
export const FIRST_SHOT_FREES = true;
