/**
 * The pure maths of a spinner's painted instrument — how big it draws, how it
 * lies when quiet (stopped), how it bounces on a note. No Phaser, so it is unit-tested.
 */

import { INSTRUMENT_MOUNT } from './spinner.data';

/** The side of the instrument picture, and the radius of the disc behind it, for a spinner of radius `r`. */
export function mountSizes(r: number): { picture: number; disc: number } {
  return { picture: r * INSTRUMENT_MOUNT.pictureFactor, disc: r * INSTRUMENT_MOUNT.discFactor };
}

/** Rotation in degrees: slumped to `side` (+1 or -1) while quiet, upright while playing. */
export function mountTilt(asleep: boolean, side: 1 | -1): number {
  return asleep ? side * INSTRUMENT_MOUNT.sleepTiltDegrees : 0;
}

/** Scale multiplier and upward lift (px) of the picture for a pulse of 0-1 on a spinner of radius `r`. */
export function mountBounce(pulse: number, r: number): { scale: number; lift: number } {
  const p = Math.max(0, Math.min(1, pulse));
  return { scale: 1 + p * INSTRUMENT_MOUNT.pulseScale, lift: p * r * INSTRUMENT_MOUNT.pulseLift };
}

/** How much a fully dry picture is dimmed toward the sketch's grey (the Show fades a musician as its charge falls). */
export const DRY_DIM = 0.38;

/** Tint colour (0xRRGGBB, grey) that dims a picture: full white while playing; `dry` (0 to 1) dims it further. */
export function mountTint(asleep: boolean, dry = 0): number {
  const dim = 1 - DRY_DIM * Math.min(1, Math.max(0, dry));
  const level = Math.round(255 * (asleep ? INSTRUMENT_MOUNT.sleepBrightness : 1) * dim);
  return (level << 16) | (level << 8) | level;
}
