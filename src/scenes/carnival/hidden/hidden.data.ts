/** Every number of soak-to-find: when it starts, how much water finds a critter, where the five hide, what they pay. */

/** Nothing can be found, and nothing shimmers, before this many ms of play. */
export const HIDDEN_UNLOCK_MS = 35000;
/** The faint shimmer over an unfound critter's place comes this often, ms. */
export const SHIMMER_EVERY_MS = 20000;
/** Critters hidden in each place. */
export const CRITTERS_PER_PLACE = 5;

/** The wash grid: cells across and down the playfield. */
export const GRID_COLS = 32;
export const GRID_ROWS = 18;
/** One splash wets cells within this radius (px) by this much (0 to 1). */
export const STAMP_RADIUS_PX = 46;
export const STAMP_STRENGTH = 0.34;
/** A cell counts as painted at or above this wetness; wetness dries by this much a second. */
export const WET_AT = 0.5;
export const DRY_PER_S = 0.012;
/** A critter's patch: its radius (px), and the share of its cells that must be painted to find it. */
export const PATCH_RADIUS_PX = 92;
export const FOUND_SHARE = 0.7;
/** Below this share nothing shows; between it and FOUND_SHARE a grey pencil shape rises. */
export const SKETCH_FROM_SHARE = 0.25;
export const SKETCH_MAX_ALPHA = 0.5;

/** Gold a critter pays when found, and how long it pops before it flies to its jar, ms. */
export const FIND_PAY = 220;
export const POP_MS = 950;
export const FLY_MS = 520;
/** A critter's drawn height, px. */
export const CRITTER_PX = 78;
/** The jar: size, spacing and where the first sits (from the right edge and the top strip). */
export const JAR_PX = 46;
export const JAR_GAP_PX = 10;
export const JAR_FROM_RIGHT_PX = 38;
export const JAR_FROM_TOP_PX = 256;
/** Critter inside a jar, share of the jar. */
export const JAR_CRITTER_SHARE = 0.72;

/** Wet blots left by water: how many at most, life in ms, size (px). */
export const BLOT_CAP = 60;
export const BLOT_LIFE_MS = 2600;
export const BLOT_PX = 84;
export const BLOT_ALPHA = 0.24;

/** Where critters may hide: fractions of the playfield (x, y). Each place picks five by its id. */
export const HIDING_PLACES: readonly (readonly [number, number])[] = [
  [0.1, 0.22],
  [0.28, 0.5],
  [0.5, 0.18],
  [0.72, 0.46],
  [0.9, 0.24],
  [0.16, 0.78],
  [0.4, 0.72],
  [0.62, 0.78],
  [0.84, 0.68],
  [0.5, 0.45],
];
/** Used when a place's cast has too few painted pictures to give five. */
export const FALLBACK_CRITTERS: readonly string[] = [
  'cat',
  'squirrel',
  'pigeon',
  'parrot',
  'monkey',
];
