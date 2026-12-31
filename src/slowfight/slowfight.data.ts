/** Every number and switch of the weak-phone pass (docs/PLAYTEST_31D_MOBILE_2026-12-31.md, problems 2 to 4). Each switch is also `?name=0` in a test link. */

/** `slowbite`: the slow gears act inside a boss fight (steps at his phases, at a lost heart and as he arrives; a quicker crawl; a shorter rest of the fight). */
export const SLOWBITE_ON = true;
/** `slowpaint`: a phone that stays slow for whole waves is given the painted look at the next wave break or world, behind the curtain, for the session. */
export const SLOWPAINT_ON = true;
/** `quickstart`: no opening wheel on a handheld's first-ever launch, no aeroplane flight on a slow device, and the wheel on real time. */
export const QUICKSTART_ON = true;
/** `lookhold`: once a world is shown in 3D it stays so (no gate shut again), and the 3D launcher is seen only when it is dressed and drawn, never the painted one first. */
export const LOOKHOLD_ON = true;

/** The crawl watch inside `slowbite`. */
export const BITE = {
  /** Windows (a second each) in a row under the crawl's frame rate before a step is taken at once. */
  crawlWindows: 3,
  /** A frame up to this long is counted (it was thrown away over a second, so a phone at one frame a second was never slow); a longer one is a tab that was away. */
  longestMs: 4000,
  /** Under this a crawl takes two gears in one step. */
  deepFps: 4,
} as const;

/** When a phone is given the painted look: its average frame rate over whole waves. */
export const FALL = {
  /** `waves` in a row of one world under `slowFps`, or one under `hopelessFps`. */
  slowFps: 12,
  waves: 2,
  hopelessFps: 8,
  /** The longest one frame counts for, ms: a fast phone that stalls now and then (a world loading, the sound starting, a call) is not a slow one. */
  mostMs: 500,
  /** A world's first waves say nothing: its pictures and shaders are still going to the graphics chip. */
  skipWaves: 1,
  /** A wave with less than this measured says nothing, ms. */
  minMs: 4000,
  /** The curtain is asked to shut over this long, and the look is changed this long after, ms. */
  closeMs: 420,
  changeMs: 520,
} as const;

/** Remembered for the page's session: this phone plays the painted look. */
export const FALL_KEY = 'gss_painted2';

/** A device under this is spared the wheel's aeroplane flight. */
export const FLIGHT_MIN_FPS = 25;
/** The longest one frame moves the wheel's clock, ms. */
export const MOMENT_FRAME_MS = 400;
/** The blaster's own model is waited for no longer than this before the plain sling is shown, ms. */
export const MODEL_WAIT_MS = 3000;
