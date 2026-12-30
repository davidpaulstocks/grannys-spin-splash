/** Every number of "phone1" (docs/PHONE1_2026-12-30.md): the first seconds on a slow phone, a much cheaper flat tier, a clearer Garden, an idle cue. */

/** The kill switch: false, or `?phone1=0` in a test link, and every part of phone1 is off (the old behaviour). */
export const PHONE1_ON = true;

/** The Phaser canvas's pixels a logical px on a slow phone (the lowest the canvas ever goes): its 1.25 is 56% more pixels. */
export const FLAT_RENDER_SCALE = 1;
/** A second, last step for a GPU that still crawls at 1: fewer than half the pixels of the usual 1.25 (the picture is softer, the game moves). */
export const FLAT_FLOOR_SCALE = 0.75;

/** The game loop's own watch (not the 3D's): it ends the game's extra pixels when a whole window is this slow. */
export const FLAT_WATCH = {
  /** Frames in this long after the loading screen goes are not counted (shaders, decoding). */
  graceMs: 3000,
  windowMs: 2000,
  /** Under this a window is a crawl; `windows` in a row drop the canvas to `FLAT_RENDER_SCALE`. */
  crawlFps: 8,
  windows: 2,
} as const;

/** A creature's picture is held back for its model at most this long since the scene was built, ms, on a phone (5 s elsewhere): the first creature is there about 0.5 s after the loading screen goes. */
export const PHONE_PENDING_GIVE_UP_MS = 900;

/** The stage canvas shows only once Phaser itself has drawn this many frames with the loading screen gone, or after `stageGateCapMs`. */
export const STAGE_GATE = { frames: 3, capMs: 4000 } as const;

/** Where the quality ladder drops straight to flat: a window under this at the lowest tier is a crawl even once. */
export const HOPELESS_FPS = 5;

/** The idle cue: a player who has not thrown for `afterMs` gets a pulsing ring on the nearest creature and a hand pointing at it. */
export const IDLE_CUE = {
  afterMs: 5000,
  /** Before the very first throw the first creature is marked this soon (ms of play). */
  firstMs: 1500,
  /** Shown again this long after it went (a throw ended it) if the player stops again. Measured from the last throw. */
  ringHalf: 74,
  ringWidth: 9,
  depth: 74,
  /** Per second, the ring's pulse. */
  pulseHz: 1.6,
  /** The hand rests this far below the creature's centre, px. */
  handDrop: 10,
  handDepth: 75,
  maxDtMs: 100,
} as const;

/** The Garden's picture, lifted a little where a phone shows it (data only: read by the stage's grade and the aim ring). */
export const GARDEN_LIFT = {
  /** More light in the Garden's grade (a share, 1 = as before). */
  exposure: 1.1,
  /** Less fog (a share of the old density). */
  fog: 0.7,
  /** The aim ring's gold, drawn thicker by this share. */
  ringBoost: 1.25,
  /** A creature's outline/brightness lift at a phone's distance (a share on top of 1). */
  creatureLift: 0.12,
} as const;

/** A handheld that does not start at the full tier stops waiting for the 3D sooner: the painted Garden, the HUD and the first creature are on screen about this long after the pictures are in (ms), and the 3D comes up behind them (the stage gate shows it once it is drawn). */
export const PHONE_WAIT = { backstageMs: 900, liftMs: 300 } as const;

/** The Garden-to-next-world hand-over, shortened (ms): the beaten villain's rescue wait (2,600), and the cage's burst hold under the end-of-place moment (900). The cage still waits for its climax; only the idle holds are cut. */
export const HANDOVER = { rescueMs: 1600, burstHoldMs: 600 } as const;
