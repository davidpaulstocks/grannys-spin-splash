/** The readable-targets rules as pure functions (no Phaser, unit-tested): the blend metric and the boss-fight caps. */

import { featureOn } from '../../../systems/featureSwitch';
import { BACKDROP, BLEND, BOSS_CLUTTER, READABLE_ON, READABLE_PARAM, RIM } from './readable.data';

export const readableOn = (): boolean => featureOn(READABLE_PARAM, READABLE_ON);

export type Rgb = readonly [number, number, number];

const lin = (c: number): number => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
};

/** Relative luminance, 0 to 1. */
export const luminance = ([r, g, b]: Rgb): number => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);

/** The lightness ratio of two colours, 1 (the same) and up. */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Hue (degrees) and chroma (0 to 1) of a colour. */
export function hueChroma([r, g, b]: Rgb): { hue: number; chroma: number } {
  const mx = Math.max(r, g, b) / 255;
  const mn = Math.min(r, g, b) / 255;
  const d = mx - mn;
  if (d === 0) return { hue: 0, chroma: 0 };
  const R = r / 255;
  const G = g / 255;
  const B = b / 255;
  const h = mx === R ? ((G - B) / d) % 6 : mx === G ? (B - R) / d + 2 : (R - G) / d + 4;
  return { hue: (h * 60 + 360) % 360, chroma: d };
}

/** The smallest angle between two hues, degrees. */
export function hueDistance(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

/** 0 (stands out well) to 1 (hidden): how much a creature colour `c` blends into a backdrop colour `b`. */
export function blendScore(c: Rgb, b: Rgb): number {
  const ratio = contrastRatio(c, b);
  const light = Math.max(0, Math.min(1, (BLEND.minRatio - ratio) / (BLEND.minRatio - 1)));
  const hc = hueChroma(c);
  const hb = hueChroma(b);
  const grey = Math.min(hc.chroma, hb.chroma) < BLEND.greyChroma;
  const hue = grey ? 1 : Math.max(0, 1 - hueDistance(hc.hue, hb.hue) / BLEND.minHueDeg);
  return light * hue;
}

/** True when `blendScore` says a creature is lost against its backdrop. */
export const blends = (c: Rgb, b: Rgb): boolean => blendScore(c, b) > 0.5;

/** True when a target of `kind` counts toward the boss fight's cap on small things. */
export const isSmall = (kind: string): boolean => kind !== 'singer' && kind !== 'giant';

/** Whether another small thing may join the wall now: with a boss out, only up to the cap. */
export function smallAllowed(smallsAlive: number, bossOut: boolean, on: boolean = readableOn()): boolean {
  return !(on && bossOut) || smallsAlive < BOSS_CLUTTER.smalls;
}

/** The weak point ring's draw depth: over the crows and minions with the switch on. */
export const weakRingDepth = (plain: number, on: boolean = readableOn()): number =>
  on ? Math.max(plain, BOSS_CLUTTER.weakRingDepth) : plain;

/** A stage grade made calmer behind the creatures: less colour, a little darker (neutral values pass through when `on` is 0). */
export function calmGrade<T extends { on: readonly [number, number, number, number]; light: readonly number[]; dark: readonly number[] }>(
  g: T,
  on: boolean = readableOn(),
): T {
  if (!on || g.on[0] <= 0) return g;
  return {
    ...g,
    on: [g.on[0], g.on[1] * BACKDROP.sat, g.on[2], g.on[3]],
    light: g.light.map((v) => v * BACKDROP.dim),
    dark: g.dark.map((v) => v * BACKDROP.dim),
  };
}

/** The creatures' Ink line, times: thicker so a body stands off the foliage. */
export const inkScale = (on: boolean = readableOn()): number => (on ? RIM.inkScale : 1);
