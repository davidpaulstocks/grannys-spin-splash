/** The big charge as pure rules (no Phaser, unit-tested): the switch, the phases of a hold, the ring's size and colour, spark counts, the blast's radius. */

import { featureOn } from '../../../systems/featureSwitch';
import { SUPER } from '../superbomb/superbomb.data';
import { BIG_FX, BIG_RING, CHARGEBIG_PARAM, CHARGEBLAST_BIG_ON } from './bigcharge.data';

export const bigOn = (): boolean => featureOn(CHARGEBIG_PARAM, CHARGEBLAST_BIG_ON);

export type BigPhase = 'idle' | 'hold' | 'build' | 'ready';

/** The share of the whole hold taken by the deliberate beat before the ring starts. */
export const delayShare = (): number => SUPER.delayMs / SUPER.holdMs;

/** The ring's fill, 0 to 1: nothing until the deliberate beat is done, then a straight run to full. */
export function ringShare(share: number): number {
  const d = delayShare();
  return Math.max(0, Math.min(1, (share - d) / (1 - d)));
}

/** What the hold is doing: in its beat, building, or ready; nothing held is idle. */
export function phaseOf(share: number, charged: boolean): BigPhase {
  if (charged) return 'ready';
  if (share <= 0) return 'idle';
  return ringShare(share) > 0 ? 'build' : 'hold';
}

/** Radius of the ring round the pouch for a view whose shorter side is `shorter`, px. */
export const ringRadius = (shorter: number): number =>
  Math.max(BIG_RING.minPx, Math.min(BIG_RING.maxPx, shorter * BIG_RING.radiusShare));

const mix = (a: number, b: number, t: number): number => Math.round(a + (b - a) * t);

/** Heat: gold at the start, orange-gold midway, white-hot at the end (a colour number). */
export function heatColour(s: number): number {
  const stops: [number, number][] = [
    [0, 0xffc93c],
    [0.55, 0xff9a3a],
    [1, 0xfff6d8],
  ];
  const t = Math.max(0, Math.min(1, s));
  const i = t < stops[1][0] ? 0 : 1;
  const [t0, c0] = stops[i];
  const [t1, c1] = stops[i + 1];
  const k = (t - t0) / (t1 - t0);
  const r = mix((c0 >> 16) & 255, (c1 >> 16) & 255, k);
  const g = mix((c0 >> 8) & 255, (c1 >> 8) & 255, k);
  const b = mix(c0 & 255, c1 & 255, k);
  return (r << 16) | (g << 8) | b;
}

/** Sparks a second drawn in toward the pouch at ring fill `s`. */
export const sparkRate = (s: number): number =>
  BIG_FX.sparkRate[0] + (BIG_FX.sparkRate[1] - BIG_FX.sparkRate[0]) * s * s;

/** A smooth rise, for the rumble and the edges. */
export const eased = (s: number): number => s * s * (3 - 2 * s);

/** How far the pouch is shaken, px: nothing in the beat, more as the ring fills. */
export const jitterAmp = (s: number): number => BIG_FX.jitterPx * s * s;

/** The blast's true radius, px (the splash the bomb leaves the muzzle with). */
export const blastRadius = (portrait: boolean): number =>
  SUPER.splashPx[portrait ? 'upright' : 'sideways'];

/** The READY ring burst over `t` 0..1. */
export const burstFrame = (t: number): { scale: number; alpha: number } => ({
  scale: 1 + (BIG_RING.burstScale - 1) * (1 - (1 - t) * (1 - t)),
  alpha: Math.max(0, 1 - t),
});
