/**
 * The bomb's colours, tuned from the blaster's own (pure, unit-tested). A flat fill of the blaster's
 * colour read as "a big ball of blue or pink"; here one colour becomes a small ramp: a body that is
 * never fully saturated, a cooler deep tone for the glass's edge, a warmer light tone for its clear
 * middle, a near-white glint, and an accent that is always a different hue.
 */

import { COLOUR } from '../../../utils/colour';
import type { Palette } from './look.types';

export interface Hsl {
  /** Degrees, 0 to 360. */
  readonly h: number;
  readonly s: number;
  readonly l: number;
}

/** Every number of the tuning. */
export const TUNE = {
  /** The body's saturation and lightness are kept inside these. */
  satMin: 0.5,
  satMax: 0.78,
  lightMin: 0.42,
  lightMax: 0.66,
  /** A pale colour (snow, ice) may stay this light: it is still glass, not paper. */
  paleFrom: 0.8,
  paleMax: 0.78,
  /** Under this chroma (max minus min channel) a colour is a neutral: it keeps a muted tint. */
  neutralChroma: 0.13,
  neutralSat: 0.32,
  /** Under this it has no hue of its own worth keeping: it takes water's. */
  greyChroma: 0.06,
  waterHue: 205,
  /** The deep tone: hue pulled toward violet-blue, darker. */
  deepHue: 255,
  deepTurn: 16,
  deepSat: 1.15,
  deepLight: 0.58,
  /** The light tone: hue pulled toward warm yellow, paler. */
  lightHue: 55,
  lightTurn: 10,
  lightSat: 0.72,
  lightLift: 0.55,
  glintLight: 0.965,
  /** An accent nearer than this to the body's hue is swapped for gold (or pink, on a gold body). */
  accentGap: 30,
  goldHue: 45,
  pinkHue: 335,
} as const;

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

/** Splits 0xRRGGBB into 0..1 channels. */
function channels(c: number): [number, number, number] {
  return [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255];
}

/** The gap between a colour's brightest and dullest channel, 0 to 1: how much colour it has. */
export function chroma(c: number): number {
  const [r, g, b] = channels(c);
  return Math.max(r, g, b) - Math.min(r, g, b);
}

export function toHsl(c: number): Hsl {
  const [r, g, b] = channels(c);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h *= 60;
  return { h: (h + 360) % 360, s: clamp(s, 0, 1), l };
}

export function fromHsl(h: number, s: number, l: number): number {
  const hue = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * clamp(s, 0, 1);
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, g, b] =
    hue < 60
      ? [c, x, 0]
      : hue < 120
        ? [x, c, 0]
        : hue < 180
          ? [0, c, x]
          : hue < 240
            ? [0, x, c]
            : hue < 300
              ? [x, 0, c]
              : [c, 0, x];
  const to = (v: number): number => Math.round(clamp(v + m, 0, 1) * 255);
  return (to(r) << 16) | (to(g) << 8) | to(b);
}

/** The shorter way round between two hues, 0 to 180 degrees. */
export function hueGap(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

/** Hue `h` turned toward `target` the shorter way, by at most `maxDeg`. */
export function hueTowards(h: number, target: number, maxDeg: number): number {
  let d = (((target - h) % 360) + 540) % 360;
  d -= 180;
  return (h + clamp(d, -maxDeg, maxDeg) + 360) % 360;
}

/** A colour between `a` and `b` (`k` 0 to 1), channel by channel. */
export function mixColour(a: number, b: number, k: number): number {
  const [ar, ag, ab] = channels(a);
  const [br, bg, bb] = channels(b);
  const to = (x: number, y: number): number => Math.round((x + (y - x) * clamp(k, 0, 1)) * 255);
  return (to(ar, br) << 16) | (to(ag, bg) << 8) | to(ab, bb);
}

/** `c` as a canvas colour at `alpha`. */
export function css(c: number, alpha = 1): string {
  return `rgba(${(c >> 16) & 255},${(c >> 8) & 255},${c & 255},${alpha})`;
}

/** The body colour for a blaster's colour: its hue kept, its saturation and lightness brought into glass's range. */
export function bodyHsl(colour: number): Hsl {
  const { h, s, l } = toHsl(colour);
  const cr = chroma(colour);
  const neutral = cr < TUNE.neutralChroma;
  const hue = cr < TUNE.greyChroma ? TUNE.waterHue : h;
  const sat = neutral ? TUNE.neutralSat : clamp(s, TUNE.satMin, TUNE.satMax);
  const top = l > TUNE.paleFrom ? TUNE.paleMax : TUNE.lightMax;
  return { h: hue, s: sat, l: clamp(l, TUNE.lightMin, top) };
}

/** The accent for a body of hue `bodyHue`: the blaster's own second colour when it is a colour and a different one, else gold (pink on a gold body). */
export function accentFor(accent: number, bodyHue: number): number {
  const a = toHsl(accent);
  if (chroma(accent) >= TUNE.neutralChroma && hueGap(a.h, bodyHue) >= TUNE.accentGap)
    return fromHsl(a.h, clamp(a.s, 0.55, 0.9), clamp(a.l, 0.5, 0.7));
  return hueGap(TUNE.goldHue, bodyHue) >= TUNE.accentGap
    ? fromHsl(TUNE.goldHue, 0.92, 0.62)
    : fromHsl(TUNE.pinkHue, 0.85, 0.68);
}

/** The palette a bomb is painted in, from the blaster's main colour and its second. */
export function harmonise(colour: number, accent: number): Palette {
  const b = bodyHsl(colour);
  return {
    body: fromHsl(b.h, b.s, b.l),
    deep: fromHsl(
      hueTowards(b.h, TUNE.deepHue, TUNE.deepTurn),
      Math.min(0.9, b.s * TUNE.deepSat),
      b.l * TUNE.deepLight,
    ),
    light: fromHsl(
      hueTowards(b.h, TUNE.lightHue, TUNE.lightTurn),
      b.s * TUNE.lightSat,
      b.l + (1 - b.l) * TUNE.lightLift,
    ),
    glint: fromHsl(b.h, Math.min(b.s, 0.5) * 0.5, TUNE.glintLight),
    accent: accentFor(accent, b.h),
    ink: COLOUR.ink,
  };
}
