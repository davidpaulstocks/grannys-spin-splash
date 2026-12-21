/** Every number of the one-time map moment (interlude/): when it is due, how long it runs and how far it zooms. */

/** The scene's key. */
export const MAP_MOMENT_SCENE = 'RestoreMapMoment';

/** The moment is shown once, when the bus leaves a place with this many places done (docs/FINAL_STRATEGY.md 2.5). */
export const MAP_MOMENT_AFTER_PLACES = 3;

/** The phases, ms: about six seconds in all, and never waiting for a press. */
export const MOMENT = {
  fadeInMs: 300,
  /** The place just left colours in and its bandleader hops aboard. */
  lingerMs: 900,
  /** The bus drives along the road to the next place while the view zooms out and in. */
  driveMs: 3900,
  /** The gold ring rings on the next place and its caged bandleader rattles. */
  arriveMs: 600,
  fadeOutMs: 300,
  /** A press speeds the moment up only from this long after it opened (a stray press from play does nothing). */
  skipFromMs: 400,
  /** A press runs the rest of the moment this many times faster. */
  skipSpeed: 8,
} as const;

/** The camera's zoom while the whole journey is shown: a share of the usual zoom (smaller shows more). */
export const ZOOM = {
  out: 0.5,
  /** The drive's progress at which the zoom-out is done, where the zoom-in begins and where it is done. */
  outDone: 0.35,
  inFrom: 0.6,
  inDone: 0.92,
} as const;

/** How long the map's pictures are waited for before the moment is dropped and play goes straight on, ms. */
export const MOMENT_ART_WAIT_MS = 4000;

/** The rescued bandleaders riding on the bus: how many, how tall, how far apart, how high above it and how much they bob. */
export const RIDERS = { max: 4, height: 58, gap: 30, lift: 54, bob: 4, popMs: 260 } as const;

/** The fade along the map's long sides, logical px of the map (it shows only while zoomed out). */
export const SIDE_FADE_PX = 320;
