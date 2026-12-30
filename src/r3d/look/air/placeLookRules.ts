/** The arithmetic of a place's grade (pure, unit-tested): what a stage's shader and sky take from a row, and the picture a painted backdrop is multiplied by. */

import { DRIFT, FLAT, GLOBAL_GRADE_PLACES, LOOKS, lookOf, type PlaceLook, type Rgb } from './placeLook.data';

const mix = (a: Rgb, b: Rgb, k: number): Rgb => [0, 1, 2].map((i) => (a[i] ?? 1) + ((b[i] ?? 1) - (a[i] ?? 1)) * k) as unknown as Rgb;
const scale = (a: Rgb, k: number): Rgb => a.map((v) => v * k) as unknown as Rgb;

/** True for a place that has a row of its own and takes no grade from the Garden's pipeline. */
export const ownsGrade = (place: string): boolean => Object.hasOwn(LOOKS, place) && !GLOBAL_GRADE_PLACES.includes(place);

/** The stage shader's grade for a row (the same shape as the Garden's `GRADE`). */
export function gradeOfRow(l: PlaceLook): { sat: number; contrast: number; light: Rgb; dark: Rgb; from: number; to: number; far: Rgb } {
  return { sat: l.sat, contrast: 0.32, light: l.warm, dark: l.cool, from: 0.22, to: 0.75, far: mix(l.cool, [1, 1, 1], 0.55) };
}

/** The sky's bands for a row, top (cool) to foot (warm). */
export function skyBandsOfRow(l: PlaceLook): readonly { readonly t: number; readonly rgb: Rgb }[] {
  return [
    { t: 0, rgb: mix(l.cool, [1, 1, 1], 0.3) },
    { t: 0.45, rgb: mix(l.cool, l.warm, 0.5) },
    { t: 0.75, rgb: l.warm },
    { t: 1, rgb: mix(l.warm, l.cool, 0.25) },
  ];
}

/** Blends bands at `t` (0 top, 1 foot). */
export function tintAt(bands: readonly { readonly t: number; readonly rgb: Rgb }[], t: number): Rgb {
  const a = Math.min(1, Math.max(0, t));
  for (let i = 1; i < bands.length; i++) {
    const lo = bands[i - 1];
    const hi = bands[i];
    if (!lo || !hi || a > hi.t) continue;
    return mix(lo.rgb, hi.rgb, (a - lo.t) / Math.max(1e-6, hi.t - lo.t));
  }
  return bands[bands.length - 1]?.rgb ?? [1, 1, 1];
}

/** The tint a painted backdrop is multiplied by at height `v` (0 top, 1 bottom): never above 1 (a multiply cannot lift), the lights' warmth above and the shadows' cool toward the eye. */
export function flatTint(l: PlaceLook, v: number): Rgb {
  const top = mix(l.cool, l.warm, 0.3);
  const mid = mix(l.cool, l.warm, 0.7);
  const low = scale(mix(l.cool, l.warm, 0.45), 0.93);
  const peak = Math.max(...top, ...mid, ...low, 1);
  const at = v < 0.5 ? mix(top, mid, v / 0.5) : mix(mid, low, (v - 0.5) / 0.5);
  return scale(at, 1 / peak);
}

/** The multiply picture, `w` by `h` px, as RGBA bytes: the tint from top to foot and the corners pulled toward the shadows' colour. */
export function flatPixels(l: PlaceLook, w: number, h: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(w * h * 4);
  const dark = scale(l.cool, 0.45);
  const peak = Math.max(...l.cool, ...l.warm, 1);
  for (let y = 0; y < h; y++) {
    const v = (y + 0.5) / h;
    const t = flatTint(l, v);
    for (let x = 0; x < w; x++) {
      const out01 = Math.hypot((x + 0.5) / w - 0.5, v - 0.5) / Math.SQRT1_2;
      const k = Math.max(0, (out01 - 0.5) / 0.5);
      const c = Math.min(0.9, l.vig * FLAT.vigGain) * k * k * (3 - 2 * k);
      const at = (y * w + x) * 4;
      for (const i of [0, 1, 2] as const) out[at + i] = Math.round(255 * Math.min(1, ((t[i] ?? 1) * (1 - c) + (dark[i] ?? 0.4) / peak * c)));
      out[at + 3] = 255;
    }
  }
  return out;
}

/** The tint the multiply layer wears at progress `p` (0 the start of a place, 1 its boss): from untouched toward the row's drift, eased. */
export function driftTint(place: string, p: number): Rgb {
  const k = Math.min(1, Math.max(0, p));
  const e = k * k * (3 - 2 * k) * DRIFT.strength;
  return mix([1, 1, 1], lookOf(place).drift, e);
}

/** Progress through a place: its waves, then 1 at the boss. */
export function progressOf(wave: number, waves: number, bossOut: boolean): number {
  if (bossOut) return 1;
  return Math.min(1, Math.max(0, (wave - 1) / Math.max(1, waves)));
}

/** One step of the followed progress (so a jump between waves is a slow turn of colour). */
export function followProgress(now: number, target: number, dtS: number): number {
  const k = 1 - Math.exp(-dtS * DRIFT.follow);
  return now + (target - now) * k;
}

/** The glow's brightness at time `t` (a slow swell). */
export function glowAlpha(base: number, pulse: number, hz: number, tS: number, phase: number): number {
  return base * (1 + pulse * Math.sin((tS * hz + phase) * Math.PI * 2));
}
