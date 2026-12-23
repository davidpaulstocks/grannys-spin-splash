/**
 * Pure rules of the aim's look (no Phaser, unit-tested): which baked size a ring of any radius is
 * drawn from (so a baked picture is never stretched up and blurred), how the landing reticle closes
 * in as the pull charges, the colour ramp from Cloud through the launcher's colour to gold, the
 * beads' taper along the arc, and the pull gauge's ticks.
 */

import { AIM_LOOK } from './aimLook.data';

/** The baked size a ring of radius `r` is drawn from: sizes step by `AIM_LOOK.bucketRatio`, so a picture is shown within about 6% of its baked size. */
export function ringBucket(r: number): number {
  const { bucketMin, bucketRatio } = AIM_LOOK;
  const k = Math.max(
    0,
    Math.round(Math.log(Math.max(r, bucketMin) / bucketMin) / Math.log(bucketRatio)),
  );
  return Math.round(bucketMin * bucketRatio ** k * 2) / 2;
}

/** The radius of the landing reticle at a pull of `power` (0..1): wide and loose at a light pull, tight at a full one. */
export function coreRadius(power: number): number {
  const p = clamp01(power);
  const eased = 1 - (1 - p) * (1 - p);
  return AIM_LOOK.coreMaxPx + (AIM_LOOK.coreMinPx - AIM_LOOK.coreMaxPx) * eased;
}

/** Mixes two 0xRRGGBB colours, `k` 0 (a) to 1 (b). */
export function mixColour(a: number, b: number, k: number): number {
  const t = clamp01(k);
  const ch = (s: number): number => {
    const x = (a >> s) & 255;
    const y = (b >> s) & 255;
    return Math.round(x + (y - x) * t) << s;
  };
  return ch(16) | ch(8) | ch(0);
}

/**
 * The aim's colour at a pull of `power`: Cloud at rest, the launcher's own colour by
 * `AIM_LOOK.rampTintAt`, and gold once the pull is ready (a perfect pull).
 */
export function rampColour(power: number, tint: number, ready: boolean): number {
  const { cloud, gold, rampTintAt } = AIM_LOOK;
  if (ready) return gold;
  const p = clamp01(power);
  if (p <= rampTintAt) return mixColour(cloud, tint, p / rampTintAt);
  // Past the launcher's colour it warms toward gold, but only half way: the full gold is the reward.
  return mixColour(tint, gold, (0.5 * (p - rampTintAt)) / (1 - rampTintAt));
}

/** A bead `d` px along an arc `total` px long: its radius and how visible it is (big and bright near the launcher, small and faint toward the target). */
export function beadLook(d: number, total: number): { r: number; alpha: number } {
  const f = total > 0 ? clamp01(d / total) : 0;
  const { beadMaxPx, beadMinPx } = AIM_LOOK;
  return { r: beadMaxPx + (beadMinPx - beadMaxPx) * f, alpha: 0.95 - 0.5 * f };
}

/** The baked bead size nearest radius `r` (beads are baked in a few sizes so none is stretched). */
export function beadBucket(r: number): number {
  const sizes = AIM_LOOK.beadSizes;
  let best = sizes[0] as number;
  for (const s of sizes) if (Math.abs(s - r) < Math.abs(best - r)) best = s;
  return best;
}

/** The pull gauge's ticks: each one's share of the full pull, and whether the pull has reached it. */
export function gaugeTicks(fraction: number): { at: number; lit: boolean }[] {
  const { gaugeTicks: n, gaugeStart } = AIM_LOOK;
  const out: { at: number; lit: boolean }[] = [];
  for (let i = 0; i < n; i++) {
    const at = gaugeStart + ((1 - gaugeStart) * i) / (n - 1);
    out.push({ at, lit: fraction >= at - 1e-6 });
  }
  return out;
}

/** How visible the gauge is: it fades in over the first part of a pull. */
export function gaugeAlpha(fraction: number): number {
  return clamp01(fraction / AIM_LOOK.gaugeFadeIn);
}

/** The reticle's gentle breath at `ms` (a scale near 1); a ready pull breathes a little more. */
export function reticlePulse(ms: number, ready: boolean): number {
  const amp = ready ? AIM_LOOK.pulseReady : AIM_LOOK.pulse;
  return 1 + amp * Math.sin((ms / 1000) * AIM_LOOK.pulseHz * Math.PI * 2);
}

/**
 * Texture pixels per logical px for the aim's pictures: twice the canvas's density (so a line that
 * sits between pixels stays sharp when shown smaller), at least 2, at most 3, and 2 on a phone in
 * low-power mode; a big picture is baked thinner so its texture stays within `maxSide` px.
 */
export function aimDensity(
  renderScale: number,
  lowPower: boolean,
  half = 0,
  maxSide = 1024,
): number {
  const want = Math.min(lowPower ? 2 : 3, Math.max(2, renderScale * 2));
  const fit = half > 0 ? maxSide / (half * 2) : want;
  return Math.max(renderScale, Math.min(want, fit));
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}
