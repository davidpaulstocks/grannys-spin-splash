/** How the returned thing looks and moves (package D1). The rules' numbers are in `duel.data.ts`. */

export const GOLD = {
  tint: 0xffc93c,
  bright: 0xfff1b0,
  /** The gold thing against his ordinary aimed one: big, so it is seen as it leaves his hand. */
  sizeScale: 1.35,
  /** The rim's width round the picture's own outline, as a share of its longest side. */
  rimShare: 0.09,
  /** The rim's pulse: beats a second as it leaves and as it arrives, and how far it swells. */
  pulseHz: [2, 7],
  swell: 0.09,
  alpha: [0.8, 1],
  /** Over the charge at Granny the picture stands in front of the blaster (`LOOM.depth`): the rim just behind it. */
  loomDepth: 45.9,
} as const;

/** The gold thing's charge from the play line to her hands, s (the end of its flight, inside the warning). */
export const GOLD_DIVE_S = 0.3;

/** Its charge begins at least this far above the launcher's muzzle, px: a wide screen's launcher stands over the play line, and what comes past it can no longer be thrown at. */
export const GOLD_HANG_PX = 130;

/** Harmless things thrown with it in the late stages: how many, how far from her hands (share of the stage's width) and their speed, px/s. */
export const DECOY = { count: 2, wideShare: 0.34, speed: 420 } as const;

/** Where he keeps moving as he winds up, he plants himself for only this last share of it. */
export const LATE_POSE_SHARE = 0.45;

/** The flight back into his face. */
export const FLY_BACK = {
  depth: 45,
  /** Its size on arrival against the size it was hit at (it goes away from the camera), and never smaller than this share of its own. */
  endScale: 0.6,
  spinPerS: 16,
  /** Hit, it is flattened on the bomb by this much (and this much wider), and has its shape again this soon after the hold, ms. */
  squash: { flat: 0.55, wide: 0.4, ms: 110 },
  /** It leaves fast and eases a little. */
  easePower: 0.8,
  /** The streak behind it: how much of the way it covers, its width against the thing, its strength. */
  streakShare: 0.45,
  streakWidth: 0.55,
  streakAlpha: 0.85,
} as const;

/** The gold ring where it is hit (a perfect one wider) and on his face. */
export const RINGS = { hit: 1.2, perfect: 1.8, struck: 1.6 } as const;
