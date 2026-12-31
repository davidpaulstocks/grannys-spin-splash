/** The gold on a villain about to lunge (pure, unit-tested): how strong it is and how near its ring has closed. */

/** Sizes as shares of his own; times ms. */
export const GOLD_LOOK = {
  /** The throb quickens to three a second at the blow, and never past it (the 3 Hz rule). */
  pulseHz: [1.5, 3],
  /** The colour he is lit with, between these two at each throb. */
  tint: [0xffdc7a, 0xffb82a],
  glow: { size: 0.95, throb: 0.1, alpha: 0.9 },
  /** The rim round him, and the second ring that closes onto it: they meet as he comes down. */
  rim: { size: 0.6, throb: 0.03, alpha: 1 },
  close: { from: 1.55, alpha: 0.85 },
  /** The gold is full on this soon after it begins. */
  inMs: 120,
} as const;

/** His ground shadow and the arrow over Granny, px off the play line. */
export const LUNGE_SIGN = {
  shadow: { downPx: 30, scale: [0.5, 1.7], alpha: [0.35, 0.95] },
  arrow: { upPx: 60, bobPx: 30, scale: [0.8, 1.5], alpha: [0.6, 1] },
} as const;

/** An open lunge drops his shield for this long at a time, ms (said again each frame, so it comes back by itself). */
export const GUARD_DROP_MS = 250;

export type Range = readonly [number, number];
export const between = (r: Range, k: number): number => r[0] + (r[1] - r[0]) * k;

/** Turns of the throb after `ageMs` of a warning of `warnMs` (whole turns are its peaks). */
export function pulseTurns(ageMs: number, warnMs: number): number {
  const [a, b] = GOLD_LOOK.pulseHz;
  const t = Math.min(ageMs, warnMs) / 1000;
  return a * t + ((b - a) * t * t) / (2 * (Math.max(1, warnMs) / 1000));
}

export interface GoldNow {
  /** How much of the gold is on, 0 to 1, and where its throb is. */
  readonly on: number;
  readonly pulse: number;
  /** The closing ring against the rim (1: they meet). */
  readonly close: number;
  /** How far through the warning, 0 to 1. */
  readonly k: number;
}

export function goldNow(ageMs: number, warnMs: number): GoldNow {
  const k = Math.min(1, Math.max(0, ageMs / Math.max(1, warnMs)));
  return {
    on: Math.min(1, ageMs / GOLD_LOOK.inMs),
    pulse: 0.5 + 0.5 * Math.cos(pulseTurns(ageMs, warnMs) * Math.PI * 2),
    close: GOLD_LOOK.close.from + (1 - GOLD_LOOK.close.from) * k,
    k,
  };
}

/** `a` mixed toward `b` by `k`, channel by channel. */
export function mixHex(a: number, b: number, k: number): number {
  const ch = (s: number): number =>
    Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * k) << s;
  return ch(16) | ch(8) | ch(0);
}
