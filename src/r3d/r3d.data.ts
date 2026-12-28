/** Every number of the 3D overlay: the lens, the camera's moves, the look, the budgets. Lengths are logical px unless said. */

/** The lens: the play plane fills the view exactly at this upright field of view, degrees. */
export const LENS = { fovDeg: 40, near: 20, far: 6000 } as const;

export const CAM = {
  /** The view leans this far toward the aim, and rolls this many degrees, at the screen's edge. */
  swayPx: 12,
  rollDeg: 1.5,
  /** A whole charge pulls the eye back this share of its distance; the play plane stays where it is. */
  pullBack: 0.06,
  swayTauMs: 180,
  pullInTauMs: 160,
  settleTauMs: 90,
  /** The backdrop's spare width beside the view that a full sway and roll need, px. */
  roomPx: 36,
} as const;

/** The canvas: device pixels a CSS pixel, at most; how often a still launcher is redrawn; how a slow phone is spotted. */
export const LAYER = {
  pixelRatio: 1.25,
  pixelRatioLow: 1,
  idleFps: 15,
  zIndex: 1,
  /** The overlay goes away for the session when the average over this long falls under this many frames a second. */
  watchMs: 3000,
  minFps: 26,
  /** Frames right after it starts are not counted (its shaders are being made), nor a gap this long (a hidden tab). */
  graceMs: 2000,
  gapMs: 1000,
} as const;

/** The toon look. `shade` is what the dark step keeps of the colour (linear light); its edge is where the light grazes by `edge`. */
export const TOON = {
  shade: 0.42,
  steps: 8,
  litSteps: 3,
  /** Light from the upper left, a little toward the eye. */
  light: { x: -0.55, y: 0.75, z: 0.55 },
  /** The rim: a band this wide (0 to 1) along the upper edges, this strong. */
  rimFrom: 0.66,
  rimGain: 0.3,
  /** The shine on a balloon: how tight, how strong. */
  glossFrom: 0.93,
  glossGain: 0.6,
  outlinePx: 5,
  thinOutlinePx: 3.5,
} as const;

/** Where things stand, as shares of the eye's distance to the play plane (0 on the plane, 1 at the eye). */
export const DEPTHS = { launcher: 0.3, pouchPull: 0.14, shadow: 0.2 } as const;

/** The launcher's own turn: how far its top leans away, and what a pull, a release and the aim add (radians). */
export const LEAN = {
  rest: -0.5,
  pull: 0.34,
  release: 1.1,
  yaw: 0.42,
  /** The painted rig's turn that counts as the aim right at the side (radians). */
  sideAt: 0.6,
  /** Its idle breath. */
  breath: 0.018,
  breathMs: 2600,
} as const;

/** The band, pouch and balloon. Shares of the launcher's own height unless said. */
export const BAND = {
  segments: 4,
  radius: 0.021,
  cupRadius: 0.092,
  /** The slack pouch hangs here in the launcher's own space. */
  rest: { x: 0, y: 0.83, z: 0.1 },
  sag: 0.05,
  /** The pull reaches the pouch's place by this share of a full pull. */
  pickUp: 0.16,
  /** A click with no pull flings the band from this far back. */
  tapBack: 0.22,
  /** The lesson's whole pull travels this share of the room below the muzzle. */
  demoShare: 0.5,
  /** The balloon in the pouch swells to this much of its flying size at a full pull. */
  balloonFrom: 0.82,
  balloonTo: 1.12,
} as const;

/** The bomb in flight: the most drawn, its shape, how its depth closes on the play plane, and how soon it is on the 2D bomb's line. */
export const BOMB = { max: 5, depthEase: 1.35, joinBy: 0.35, sides: 14, rings: 9 } as const;

/** Droplets: one instanced draw. Speeds px/s, gravity px/s2. */
export const DROPS = {
  max: 40,
  maxLow: 20,
  atMuzzle: 6,
  atLanding: 10,
  size: 7,
  lifeS: 0.42,
  speed: 330,
  towardEye: 420,
  gravity: 900,
} as const;
