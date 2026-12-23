/** The sling's feel (pure, unit-tested): how the band thins and strains, when it is ready, how it whips back on release. */

export const FEEL = {
  /** Strain starts at this power and is whole at 1. */
  tensionFrom: 0.55,
  /** The pull counts as full ('ready') from this power. */
  readyAt: 0.97,
  /** The ready ring breathes once every this many ms. */
  readyPulseMs: 520,
  /** A stretched band is never thinner than this share of its rest thickness. */
  thinMin: 0.5,
  /** Creaks: none under this power, then this many rising ticks up to full. */
  creakFrom: 0.2,
  creakSteps: 8,
  /** Release: the band swings past rest with this period, dying with this time constant, gone after `snapMs`. */
  snapPeriodMs: 105,
  snapTauMs: 95,
  snapMs: 420,
  /** The launcher's own kick forward on release: px at a full pull, its period and time constant. */
  kickPx: 44,
  kickPeriodMs: 170,
  kickTauMs: 85,
  kickMs: 480,
  /** The launcher stretches this much taller at the top of its forward kick. */
  kickStretch: 0.22,
  /** The launch streak lives this long, ms. */
  streakMs: 150,
  /** The pulled pouch keeps this far above the screen's bottom edge, and always travels at least this far, px. */
  pouchEdgePx: 58,
  pouchMinPx: 70,
  /** A pull's first moments: the balloon pops into the pouch and the pouch is picked up, over this long, ms. */
  loadMs: 110,
} as const;

const clamp01 = (v: number): number => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));

/** Strain of the band, 0 (slack) to 1 (about to snap), from the pull's power. */
export function tension(power: number): number {
  return clamp01((clamp01(power) - FEEL.tensionFrom) / (1 - FEEL.tensionFrom));
}

/** True at a full pull: the ready pulse shows. */
export function isReady(power: number): boolean {
  return clamp01(power) >= FEEL.readyAt;
}

/** The ready ring at `ms` since the pull became ready: it grows from 1 and fades, again and again. */
export function readyPulse(ms: number): { scale: number; alpha: number } {
  const k = (Math.max(0, ms) % FEEL.readyPulseMs) / FEEL.readyPulseMs;
  return { scale: 1 + 0.9 * k, alpha: 0.85 * (1 - k) };
}

/**
 * A pull that began `ms` ago: `at` runs 0 to 1 as the pouch is picked up from where it hung (eased out), and
 * `size` is the balloon popping into it (small, a little too big, then 1): the launcher is loaded by the pull.
 */
export function loadPop(ms: number): { at: number; size: number } {
  const k = clamp01(ms / FEEL.loadMs);
  const e = 1 - (1 - k) * (1 - k);
  return { at: e, size: (0.25 + 0.75 * e) * (1 + 0.18 * Math.sin(Math.PI * k)) };
}

/** Thickness of a rubber band stretched from `restPx` to `lenPx`, as a share of its rest thickness (rubber keeps its volume). */
export function bandThin(restPx: number, lenPx: number): number {
  if (!(lenPx > restPx) || restPx <= 0) return 1;
  return Math.max(FEEL.thinMin, Math.sqrt(restPx / lenPx));
}

/** Which creak the pull has reached: 0 for none, rising to `creakSteps` at full power. A tick plays each time it rises. */
export function creakIndex(power: number): number {
  const p = clamp01(power);
  if (p < FEEL.creakFrom) return 0;
  const k = (p - FEEL.creakFrom) / (1 - FEEL.creakFrom);
  return Math.min(FEEL.creakSteps, 1 + Math.floor(k * (FEEL.creakSteps - 1) + 1e-6));
}

/** A dying swing: 1 at 0 ms, through zero, past it and back, smaller each time. */
export function damped(ms: number, periodMs: number, tauMs: number): number {
  const t = Math.max(0, ms);
  return Math.exp(-t / tauMs) * Math.cos((2 * Math.PI * t) / periodMs);
}

/**
 * Where the released band's middle is, `ms` after the release, px behind the rest line (negative is
 * in front of it): it starts where the pouch was (`pulledPx`), whips past rest and wobbles out. Null when it has settled.
 */
export function snapBack(ms: number, pulledPx: number): number | null {
  if (ms < 0 || ms >= FEEL.snapMs) return null;
  return pulledPx * damped(ms, FEEL.snapPeriodMs, FEEL.snapTauMs);
}

/**
 * The launcher itself after a release of `fraction` (0 to 1) pull, `ms` ago: `backPx` along its barrel
 * (negative is forward: it lunges, then settles) and `stretch` added to its height. Null when settled.
 */
export function releaseKick(
  ms: number,
  fraction: number,
  pulledBackPx: number,
): { backPx: number; stretch: number } | null {
  if (ms < 0 || ms >= FEEL.kickMs) return null;
  const f = clamp01(fraction);
  // Starts at the drawn-back pose and lunges past rest: a swing about a forward-leaning middle that dies away.
  const fwd = FEEL.kickPx * f;
  const env = Math.exp(-ms / FEEL.kickTauMs);
  const swing = Math.cos((2 * Math.PI * ms) / FEEL.kickPeriodMs);
  const backPx = env * (pulledBackPx * swing - fwd * (1 - swing) * 0.5);
  return { backPx, stretch: (-backPx / Math.max(1, fwd + pulledBackPx)) * FEEL.kickStretch * f };
}

/** The streak is a plain tinted bar: kept faint, so the bomb and its own wake are what the eye follows. */
const STREAK_ALPHA = 0.3;

/** The launch streak, `ms` after the release: how long (0 to 1 of its full length) and how visible. Null when gone. */
export function streak(ms: number): { len: number; alpha: number } | null {
  if (ms < 0 || ms >= FEEL.streakMs) return null;
  const k = ms / FEEL.streakMs;
  return { len: Math.min(1, k * 2.2), alpha: STREAK_ALPHA * (1 - k) };
}

/**
 * How far the pouch travels back at a full pull, px: `maxPx` where there is room, less where the
 * muzzle stands near the bottom edge (a wide, short screen), so the balloon never leaves the screen.
 */
export function pouchTravel(
  muzzleY: number,
  bottomY: number,
  restPx: number,
  maxPx: number,
): number {
  const room = bottomY - FEEL.pouchEdgePx - muzzleY - restPx;
  return Math.max(FEEL.pouchMinPx, Math.min(maxPx, room));
}
