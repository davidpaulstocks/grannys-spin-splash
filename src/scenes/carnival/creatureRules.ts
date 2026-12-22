/** The caged creature's pose (pure): a gentle plead (sway, small hops, a wave), a bigger hop when a padlock breaks, cowering under fire. */

export const PLEAD = {
  swayHz: 1.1,
  swayRad: 0.07,
  hopEveryS: 2.4,
  hopPx: 9,
  hopS: 0.45,
  waveRad: 0.1,
  breakHopPx: 24,
  breakHopS: 0.6,
  bobHz: 2.2,
  bobPx: 3,
} as const;

export interface CreaturePose {
  /** Pixels up from standing on the floor (>= 0). */
  lift: number;
  rotation: number;
  /** Width and height factors on top of the base scale. */
  sx: number;
  sy: number;
}

/**
 * The pose `age` seconds in. `sinceBreak` is seconds since a padlock last broke (Infinity for none),
 * `cower` 0 to 1 how hard the cage is being hit.
 */
export function pleadPose(age: number, sinceBreak: number, cower: number): CreaturePose {
  const phase = (age % PLEAD.hopEveryS) / PLEAD.hopS;
  const small = phase < 1 ? Math.sin(phase * Math.PI) * PLEAD.hopPx : 0;
  const bk = sinceBreak / PLEAD.breakHopS;
  const big = bk < 1 ? Math.sin(bk * Math.PI) * PLEAD.breakHopPx : 0;
  const bob = Math.abs(Math.sin(age * PLEAD.bobHz)) * PLEAD.bobPx;
  const wave = phase < 1 ? Math.sin(phase * Math.PI * 4) * PLEAD.waveRad : 0;
  const sway = Math.sin(age * PLEAD.swayHz * Math.PI * 2) * PLEAD.swayRad;
  const squash = bk < 1 ? 1 + 0.12 * Math.sin(bk * Math.PI) : 1;
  return {
    lift: Math.max(0, small + big + bob),
    rotation: sway + wave + Math.sin(age * 23) * 0.05 * cower,
    sx: (1 - 0.1 * cower) / squash,
    sy: (1 - 0.1 * cower + 0.07 * cower * Math.sin(age * 9)) * squash,
  };
}

/** Whether a picture that was not ready when the stage was built should be adopted now. */
export function shouldAdopt(have: boolean, ready: boolean): boolean {
  return !have && ready;
}
