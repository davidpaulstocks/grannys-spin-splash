/** Every number of a hit's impact: how strong it is, the hit-stop, the camera nudge, the recoil, the spray, the caps. */

export const STRENGTH = {
  /** A bolt's size multiple is clamped here, so a tiny bomb is a small reaction and a lobber a big one. */
  sizeMin: 0.55,
  sizeMax: 2.2,
  /** Each link of the chain adds this much, up to `chainMax` links. */
  perChain: 0.035,
  chainMax: 16,
  bullseye: 1.25,
  graze: 0.8,
  min: 0.55,
  max: 2.1,
} as const;

export const HITSTOP = {
  /** 60 to 80 ms at full strength; a graze is shorter; a slow phone takes 60% of it. */
  minMs: 40,
  maxMs: 80,
  lowShare: 0.6,
  /** The strength that earns the longest stop. */
  fullAt: 1.6,
} as const;

export const NUDGE = {
  ms: 70,
  base: 0.0012,
  perStrength: 0.0012,
  max: 0.0045,
} as const;

export const RECOIL = {
  squash: 0.9,
  squashMax: 1.7,
  flashMs: 80,
  flashMaxMs: 130,
  /** Knock-back along the bomb's way, px. */
  knockPx: 24,
  /** The wobble's swing, radians; targets under `lightSize` px spin more. */
  spin: 0.3,
  lightSize: 140,
  lightBonus: 1,
} as const;

export const SPRAY = {
  base: 5,
  perStrength: 4,
  max: 12,
  speedMin: 260,
  speedMax: 640,
  spread: 0.75,
  gravity: 900,
  lifeMin: 0.35,
  lifeMax: 0.6,
} as const;

export const SHOCK = {
  lifeS: 0.3,
  startScale: 0.18,
  endScale: 1.15,
  /** The ring is a light water blue and partly see-through (it was a solid white line). */
  tint: 0x8fd0f5,
  alpha: 0.6,
  /** A slow phone gets no light, only this share of the ring. */
  lowRing: 0.65,
} as const;

/**
 * The light of an impact (it replaced a white flash): a soft glow in the water's colour that is mostly
 * see-through, a small bright core and a starburst of streaks, all drawn additively and gone in 120 ms.
 */
export const LIGHT = {
  lifeS: 0.12,
  streakLifeS: 0.16,
  /** The glow never shows above this alpha, the core this. */
  glowAlpha: 0.45,
  coreAlpha: 0.4,
  /** The core is a pale water blue, not white. */
  coreTint: 0xbfe6ff,
  streakAlpha: 0.6,
  /** A hit's glow: px across at strength 1. */
  hitPx: 110,
  /** A kill's glow: this multiple of the target's size, more with the chain up to `chainMax` links, inside these px. */
  killShare: 1.35,
  perChain: 0.025,
  chainMax: 16,
  killMinPx: 150,
  killMaxPx: 520,
  /** The glow starts at this share of its size and swells to all of it. */
  from: 0.55,
  /** The streaks reach this multiple of the glow; the core is this share of it. */
  streakShare: 1.25,
  coreShare: 0.35,
  /** The kill's shockwave ring ends this multiple of the target's size across. */
  ringShare: 1.5,
} as const;

export const CAPS = {
  spray: 36,
  sprayLow: 16,
  rings: 8,
  lights: 8,
} as const;

/** A number pops over a chained hit from this link on, bigger and gold from the second. */
export const CHAIN_POP_FROM = 3;
export const CHAIN_POP_BIG_FROM = 8;

/** The spray and ring's colour (the droplet picture is white with a blue core). */
export const IMPACT_TINT = 0xa9dcf9;
/** The light's colour for a plain hit (the water's blue); a bullseye's is its gold. */
export const LIGHT_TINT = 0x4db3e5;
