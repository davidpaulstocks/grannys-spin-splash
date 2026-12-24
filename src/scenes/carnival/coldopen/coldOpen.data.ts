/**
 * Every number of the cold open (`?verb=carnival`, factor `open`): the villain's warning at the start
 * of a world. He is introduced, he is never beaten here (the owner, 2026-12-22: "this suggests the
 * boss was defeated... show them peek away in a threatening way, an intro and a WARNING of who you
 * will face in this world").
 */

/** How long each beat of the warning lasts, ms. */
export interface OpenTimes {
  /** He drops in from the top and lands with a thud (the boss's own entrance at the end of the world). */
  readonly arriveMs: number;
  /** He sneers, his name plate is up, then he threatens. */
  readonly menaceMs: number;
  /** He flings the caged singer up into its corner. */
  readonly flingMs: number;
  /** He backs away by himself, with a look back; the first wave is already on its way. */
  readonly retreatMs: number;
  /** His shadow hangs at the edge he left by, then fades. */
  readonly lingerMs: number;
}

/** `full`: the first world. `short`: every later world. `repeat`: a world whose warning this session has already shown. */
export type OpenKind = 'full' | 'short' | 'repeat';

export const OPEN_TIMES: Readonly<Record<OpenKind, OpenTimes>> = {
  full: { arriveMs: 550, menaceMs: 1150, flingMs: 550, retreatMs: 900, lingerMs: 1300 },
  short: { arriveMs: 400, menaceMs: 700, flingMs: 450, retreatMs: 800, lingerMs: 900 },
  repeat: { arriveMs: 300, menaceMs: 350, flingMs: 350, retreatMs: 500, lingerMs: 600 },
};

/**
 * The first wave is thrown this long before he turns to go, ms (docs/PFT_PASS_PLAN_2026-12-24.md item 14:
 * 9% of plays never reached wave 1): its first creatures fly in behind him as the cage lands, so the
 * world's first two seconds already hold something to splash. Never before the fling.
 */
export const WAVES_LEAD_MS = 500;

/** The most a later world's warning may hold the stage, ms (the owner's limit), and a repeat's. */
export const SHORT_STAGE_MAX_MS = 2500;
export const REPEAT_STAGE_MAX_MS = 1600;

/** A splash on him: he flinches for this long (soaked, dizzy), then glares for this long. He never falls. */
export const FLINCH_MS = 220;
export const GLARE_MS = 420;

/** Where he is, as shares of the view (x from its left, y from its top). */
export const POSE = {
  /** Frame zero: already half in view above the stage. */
  start: { x: 0.5, y: 0.02 },
  /** Where he lands and holds. */
  hold: { x: 0.5, y: 0.34 },
  /** Where he turns for his look back, part of the way out. */
  peek: { x: 0.74, y: 0.2 },
  /** Out past the right-hand edge. */
  exit: { x: 1.3, y: 0.12 },
  /** Where his dark shape leans back in over that edge once he has gone, its lean (rad), and how far it draws back out as it fades (a share of the view's width). */
  shadow: { x: 0.955, y: 0.2 },
  shadowLean: -0.3,
  shadowSlide: 0.3,
  /** Height as a share of the playing field, and the largest height in px. */
  heightShare: 0.8,
  maxHeightPx: 560,
  /** His size at the look back and as he leaves (he backs away from the player). */
  peekScale: 0.74,
  exitScale: 0.6,
  /** The laugh's bob (px, cycles a second), its rock (rad), and the share of the menace over which it settles at the end; the wave of his retreat, rad and cycles over the retreat. */
  bobPx: 10,
  bobPerS: 3.2,
  laughRad: 0.04,
  settleShare: 0.15,
  waveRad: 0.11,
  waveTurns: 2.5,
  /** The threat's lunge toward the player, and a glare's. */
  lunge: 0.12,
  glareLunge: 0.14,
  /** The share of the menace spent sneering before he threatens. */
  sneerShare: 0.45,
  /** The share of the retreat at which he turns and threatens once more, and for how long (shares). */
  lookBackFrom: 0.42,
  lookBackTo: 0.72,
  /** A flinch tips him back this far, rad, and shrinks him this much. */
  flinchRad: 0.16,
  flinchSquash: 0.07,
  /** The fling's swing of his arm, rad. */
  flingRad: 0.2,
  /** The dark shape: its opacity, its size against his own, the colour his picture is darkened to, and the shares of the linger at which it is fully up and starts to go. */
  shadowAlpha: 0.92,
  shadowScale: 0.7,
  shadowTint: 0x4a3c78,
  shadowUpBy: 0.12,
  shadowHoldTo: 0.6,
} as const;

/** The cage under his arm (corner-cage sized), as shares of his picture from its centre, and the arc of its flight to the corner, px. */
export const CARRIED = { x: -0.3, y: 0.3, lift: 70 } as const;

/** The splash circle on him, as a share of his height: a bomb that reaches it soaks him. */
export const HIT_RADIUS_SHARE = 0.3;

/** The sky's menace while he is on the stage, and how long it takes to clear once he turns to go. */
export const SUNSET = { tint: 0xff8a3d, alpha: 0.24, clearMs: 900 } as const;

/** After the cage lands in its corner (ms after the fling ends): the bars glint, the music is sucked away, the colour drains. */
export const AFTER_LANDING = { glintMs: 350, suckMs: 500, drainMs: 600, hitstopMs: 110 } as const;

/** The first prize (strategy F4), only when no launcher is won (`prize` off): a treat popped, or one given this long after he has gone, lends this blaster. */
export const PRIZE = {
  giftAfterMs: 6500,
  giftId: 'trophy',
  lendGunId: 'omega_soaker',
  lendTier: 3,
  lendMs: 8000,
  barHeightPx: 8,
  barColour: 0xffc93c,
} as const;
