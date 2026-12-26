/**
 * The band strip in play, made the whole band (the owner after playing build 25c on his phone: "free the
 * band might be more obvious if you show all the characters as musicians locked up in cages? That bit
 * isn't obvious that they are band members"). A window of the 25 around the place being played: the
 * freed in colour, the place's own captive in colour behind bars with a gold padlock and ring (it rattles
 * now and then), the rest pale caged silhouettes, and "+N" at each end for the ones beyond the window.
 * Upright it is a column up the right edge (freed at the bottom, by Granny; the ones still to free above
 * it); sideways a row at the bottom right (freed on the left). A tap on it opens the Band screen.
 * `BAND_STRIP_FULL = false` puts back the old strip of freed stickers only (`purpose/BandStrip.ts`).
 */

export const BAND_STRIP_FULL = true;

/** The strip's shape: face size, gap between faces, how many faces the window holds, the "+N" pill's size and the margins. */
export const STRIP = {
  portrait: { face: 76, gap: 8, window: 7, pill: 50, side: 18, bottom: 32 },
  landscape: { face: 56, gap: 6, window: 7, pill: 42, side: 20, bottom: 18 },
} as const;

/** How a slot looks by state. */
export const STRIP_LOOK = {
  /** A place still ahead: the whole slot this see-through, its picture a dark silhouette. */
  lockedAlpha: 0.62,
  /** The ones further ahead fade a little more, each step, down to `lockedFloor`. */
  lockedFadeStep: 0.04,
  lockedFloor: 0.4,
  silhouetteTint: 0x1c1e33,
  silhouetteAlpha: 0.9,
  /** The captive: its picture's size inside the disc, the ring's breathing (share of scale, cycles a second). */
  picShare: 0.86,
  ringBreathe: 0.06,
  ringPerS: 1.4,
  /** The captive's rattle: every `everyMs`, `ms` long, `px` side to side, `deg` of tilt. */
  rattle: { everyMs: 3400, firstMs: 1600, ms: 420, px: 4, deg: 7 },
  /** The freed bob on the beat (the band keeps time), px and ms a beat. */
  bobPx: 4,
  beatMs: 520,
  /** Faces hop in one after another as the strip opens, this far apart, each over `hopMs`. */
  hopStaggerMs: 55,
  hopMs: 520,
  depth: 40,
} as const;

/**
 * A musician freed at the last place, seen for the first time in the next: it stands caged where it was,
 * then the cage bursts off with a pop (`popAtMs` after the strip opens), the face hops, and the window
 * slides one place on (over `slideMs`) so the new captive is in the middle.
 */
export const STRIP_POP = {
  popAtMs: 1300,
  hopScale: 1.45,
  hopMs: 520,
  barsFlyPx: 46,
  barsMs: 460,
  slideDelayMs: 380,
  slideMs: 520,
  /** The captive's padlock smashing: its jolt (scale, ms), the gold shards, then its fall (face heights, ms, spin). */
  lockJolt: 1.5,
  lockJoltMs: 110,
  lockShards: 8,
  lockFall: 0.9,
  lockFallMs: 380,
  lockSpinDeg: 70,
} as const;

/**
 * The first place's first show only: after the FREE THE BAND! banner the strip swells, a wave runs up the
 * band rattling each cage in turn, and the "+N" of the ones still beyond swells gold, so a new player sees
 * at a glance that these are the band, locked up, and how many more there are. Wordless.
 */
export const STRIP_TOUR = {
  afterBannerMs: 1800,
  ms: 2200,
  /** Share of the tour the wave takes to run the length of the window. */
  waveShare: 0.62,
  /** The swell, upright and sideways (sideways it grows toward the launcher, so less). */
  zoom: { portrait: 1.22, landscape: 1.08 },
  /** The far pill's swell at its peak. */
  pillSwell: 0.7,
} as const;

/** The tap that opens the Band: the press zone's thickness at least (the strip's faces are thinner). */
export const STRIP_TAP = { minPx: 104 } as const;

/**
 * Guards on the tap into the Band (playtest of build 25f, recording 2: the FRIENDS grid covered play two
 * seconds in and the player threw at it for 20 s). `on = false` puts back the plain tap above.
 *  - `tapMaxMs`: only a quick tap opens it (a press held longer is a pull or a hesitation);
 *  - `belowPlayLine`: the press zone is cut to below the play line, so a tap at a creature by the right
 *    edge (a first-ever player's first throws are taps) can never land on it;
 *  - `firstRunLockMs`: a first-ever player's first world cannot open it at all for this long, ms.
 */
export const STRIP_TAP_GUARD = {
  on: true,
  tapMaxMs: 400,
  belowPlayLine: true,
  firstRunLockMs: 30000,
} as const;
