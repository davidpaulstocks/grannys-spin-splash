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
  flashLifeS: 0.14,
  flashScale: 0.9,
} as const;

export const CAPS = {
  spray: 36,
  sprayLow: 16,
  rings: 6,
  flashes: 6,
} as const;

/** A number pops over a chained hit from this link on, bigger and gold from the second. */
export const CHAIN_POP_FROM = 3;
export const CHAIN_POP_BIG_FROM = 8;

/** The spray and ring's colour (the droplet picture is white with a blue core). */
export const IMPACT_TINT = 0xcfeaff;
