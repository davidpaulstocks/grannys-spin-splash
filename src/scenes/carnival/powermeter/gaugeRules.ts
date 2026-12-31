/** The classic power gauge as pure rules (no Phaser, unit-tested): the switch, the lit segments, their colours, the MAX test and the bolt's swell and shake. */

import { featureOn } from '../../../systems/featureSwitch';
import { unit } from '../depthfire/depthFireRules';
import { CLASSIC_GAUGE_ON, GAUGE, GAUGE_PARAM } from './gauge.data';

export const classicGaugeOn = (): boolean => featureOn(GAUGE_PARAM, CLASSIC_GAUGE_ON);

const channel = (a: number, b: number, k: number, shift: number): number =>
  Math.round(((a >> shift) & 255) + (((b >> shift) & 255) - ((a >> shift) & 255)) * k);

/** A mix of two colours, `k` 0 to 1. */
export function mix(a: number, b: number, k: number): number {
  const t = unit(k);
  return (channel(a, b, t, 16) << 16) | (channel(a, b, t, 8) << 8) | channel(a, b, t, 0);
}

/** The colour at `share` along the bar: green at the start, red at the end. */
export function gradeColour(share: number): number {
  const stops = GAUGE.stops;
  const p = unit(share) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(p));
  return mix(stops[i] as number, stops[i + 1] as number, p - i);
}

/** The colour of segment `i` (0 first): the grade at its middle. */
export const segmentColour = (i: number, n: number = GAUGE.segments): number =>
  gradeColour((i + 0.5) / n);

/** How many segments are lit for a pull `level` (0 to 1): any pull at all lights the first, a full one all of them. */
export function litSegments(level: number, n: number = GAUGE.segments): number {
  const l = unit(level);
  if (l <= 0.0005) return 0;
  return Math.min(n, Math.ceil(l * n - 1e-6));
}

/** The share of the bar's length that is lit for `level` (whole segments, so it climbs in steps). */
export const litShare = (level: number, n: number = GAUGE.segments): number =>
  litSegments(level, n) / n;

/** True at a full pull: the sling says ready, or the level is at the top. */
export const isMax = (level: number, ready: boolean): boolean =>
  ready || unit(level) >= GAUGE.maxAt;

/** The bolt's scale: 1 when empty, swelling by `boltSwell` at full. */
export const boltScale = (level: number): number => 1 + GAUGE.boltSwell * unit(level);

/** The bolt's sideways shake at `ms` (nothing below `shakeFrom`, none at all when `still`). */
export function boltShake(level: number, ms: number, still: boolean): number {
  if (still) return 0;
  const l = unit(level);
  if (l <= GAUGE.shakeFrom) return 0;
  const k = (l - GAUGE.shakeFrom) / (1 - GAUGE.shakeFrom);
  return GAUGE.shakePx * k * Math.sin(ms / 18);
}

/** The MAX beat: a gentle scale pulse. */
export const maxBeatAt = (ms: number): number =>
  1 + GAUGE.maxBeat * Math.sin((Math.PI * 2 * ms) / GAUGE.maxBeatMs);

/** The flash at `sinceMs` after MAX: 1 at the start, 0 after `flashMs`. */
export const maxFlashAt = (sinceMs: number): number => unit(1 - sinceMs / GAUGE.flashMs);

/** One spark of the MAX burst at `sinceMs`: how far out (px), and its opacity; `i` of `GAUGE.burstSparks` sets its direction. */
export function sparkAt(i: number, sinceMs: number): { dx: number; dy: number; alpha: number } {
  const k = unit(sinceMs / GAUGE.burstMs);
  const a = (Math.PI * 2 * i) / GAUGE.burstSparks + 0.4;
  const r = GAUGE.burstReachPx * (1 - Math.pow(1 - k, 2));
  return { dx: Math.cos(a) * r, dy: Math.sin(a) * r, alpha: k >= 1 ? 0 : 1 - k };
}

/** The bar's middle x: `beside` px to `side` of the screen's middle, kept `edgePx` (and half the bar and bolt) inside the screen's sides. */
export function gaugeX(
  centreX: number,
  side: -1 | 1,
  left: number,
  right: number,
  portrait = true,
): number {
  const half = GAUGE.lengthPx / 2 + GAUGE.boltPx + 12;
  const x = centreX + side * GAUGE.beside[portrait ? 'tall' : 'wide'];
  return Math.max(left + GAUGE.edgePx + half, Math.min(right - GAUGE.edgePx - half, x));
}

/** One segment's width and the bar's wall, px (shared by the art and the crop). */
const WALL = GAUGE.wallPx;
export const SEG_W =
  (GAUGE.lengthPx - WALL * 2 - GAUGE.gapPx * (GAUGE.segments - 1)) / GAUGE.segments;

/** Where the lit part of the fill ends, as a distance from the bar's left end, for `n` lit segments. */
export const litWidthPx = (n: number): number =>
  n <= 0
    ? 0
    : WALL + n * SEG_W + (n - 1) * GAUGE.gapPx + (n >= GAUGE.segments ? WALL : GAUGE.gapPx / 2);

/** The bar's middle y: above the muzzle on an upright screen, near the bottom edge on a sideways one. */
export const gaugeY = (muzzleY: number, portrait: boolean, bottom: number): number =>
  portrait ? muzzleY - GAUGE.liftPx : bottom - GAUGE.wideFromBottomPx;
