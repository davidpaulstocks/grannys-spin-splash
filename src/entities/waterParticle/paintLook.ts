/** How a water paint looks at a point along the jet and a moment (pure, unit-tested). */

import type { GunDef } from '../gun/gun.types';
import { DEFAULT_PAINT, PAINTS, type PaintDef } from './paints.data';

/** How far apart (in shot sequence numbers) neighbouring points sit in a rainbow's cycle. */
const ALONG_STEP = 0.045;
/** A sparkle glints for this many milliseconds before the pattern moves on. */
const SPARKLE_MS = 90;
/** Mixes the sequence number so neighbours do not glint together. */
const SPARKLE_MIX = 2654435761;
/** The accent is the paint's colour lightened by this share. */
const ACCENT_LIGHTEN = 0.35;

/** The paint with this id, or the plain one for an unknown id. */
export function paintById(id: string): PaintDef {
  return PAINTS.find((p) => p.id === id) ?? (PAINTS[0] as PaintDef);
}

function lerpColour(a: number, b: number, t: number): number {
  const ch = (shift: number): number => {
    const x = (a >> shift) & 0xff;
    const y = (b >> shift) & 0xff;
    return Math.round(x + (y - x) * t);
  };
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

/**
 * The colour of `paint` at `phase` (whole numbers are one full cycle), or null for the plain paint,
 * which keeps the blaster's own colours. A single-colour paint is always that colour.
 */
export function paintColour(paint: PaintDef, phase: number): number | null {
  const n = paint.colours.length;
  if (n === 0) return null;
  const first = paint.colours[0] as number;
  if (n === 1) return first;
  const at = (((phase % 1) + 1) % 1) * n;
  const i = Math.floor(at);
  const a = paint.colours[i % n] as number;
  const b = paint.colours[(i + 1) % n] as number;
  return lerpColour(a, b, at - i);
}

/** The phase of the colour cycle at `timeMs`, for the shot numbered `seq` (0 for the whole jet). */
export function paintPhase(paint: PaintDef, timeMs: number, seq: number): number {
  return timeMs / paint.cycleMs - seq * ALONG_STEP;
}

/** True when the jet's point numbered `seq` glints a sparkle at `timeMs`. */
export function sparkleAt(paint: PaintDef, seq: number, timeMs: number): boolean {
  if (paint.sparkle <= 0) return false;
  const slot = Math.floor(timeMs / SPARKLE_MS);
  const h = Math.imul(seq * 31 + slot, SPARKLE_MIX) >>> 0;
  return h / 0xffffffff < paint.sparkle;
}

/** True when the jet should be banded in several colours along its length. */
export function isBanded(paint: PaintDef): boolean {
  return paint.colours.length > 1;
}

/** The blaster with the paint's colours in place of its own (the same object for the plain paint). */
export function paintedGun(gun: GunDef, paintId: string, timeMs: number): GunDef {
  if (paintId === DEFAULT_PAINT) return gun;
  const paint = paintById(paintId);
  const colour = paintColour(paint, paintPhase(paint, timeMs, 0));
  if (colour === null) return gun;
  return {
    ...gun,
    particleColour: colour,
    accentColour: lerpColour(colour, 0xffffff, ACCENT_LIGHTEN),
  };
}
