/** The rules of the boss's blow and the boss's hearts (pure, unit-tested; numbers in `bosshit.data.ts`). */

import { BLOW, BOSSHEARTS, FIST, WARN } from './bosshit.data';

const clamp01 = (k: number): number => Math.min(1, Math.max(0, k));

export type HeartState = 'full' | 'half' | 'empty';

/** Half hearts a boss at `share` (0 to 1) of its health shows out of `count` hearts: every half is a slice of 1/(2 count); a part slice is a half. */
export function bossHalves(share: number, count: number = BOSSHEARTS.count): number {
  const s = clamp01(share);
  if (s <= 0) return 0;
  return Math.min(count * 2, Math.max(1, Math.ceil(s * count * 2 - 1e-6)));
}

/** What each of the `count` hearts shows for `halves` half hearts left. */
export function heartStates(halves: number, count: number = BOSSHEARTS.count): HeartState[] {
  return Array.from({ length: count }, (_, i) => {
    const h = halves - i * 2;
    return h >= 2 ? 'full' : h === 1 ? 'half' : 'empty';
  });
}

/** The hearts that changed from `prev` halves to `now`, last first (the order a cascade pops them); each is `{ heart, to }`. */
export function heartChanges(
  prev: number,
  now: number,
  count: number = BOSSHEARTS.count,
): { heart: number; to: HeartState }[] {
  const a = heartStates(prev, count);
  const b = heartStates(now, count);
  const out: { heart: number; to: HeartState }[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const to = b[i];
    if (to !== undefined && a[i] !== to) out.push({ heart: i, to });
  }
  return out;
}

/** The last heart pulses when one heart or less is left (and the boss is alive). */
export function lastHeartPulses(halves: number): boolean {
  return halves > 0 && halves <= 2;
}

/** How many hearts the row has room for in `widthPx` (never fewer than 3 nor more than the setting). */
export function heartsThatFit(widthPx: number, sizePx: number): number {
  const per = sizePx + BOSSHEARTS.gapPx;
  return Math.max(3, Math.min(BOSSHEARTS.count, Math.floor((widthPx - BOSSHEARTS.badgePx) / per)));
}

/** The warning ring `k` (0 to 1) of the way to the blow: it swells and reddens, pulsing faster near the end. */
export function ringLook(k: number, ms: number): { alpha: number; scale: number } {
  const c = clamp01(k);
  const period = WARN.pulseMs * (1.2 - 0.6 * c);
  const pulse = 0.5 + 0.5 * Math.sin((ms / period) * Math.PI * 2);
  return {
    alpha: Math.min(1, WARN.minAlpha + 0.45 * c + 0.2 * pulse),
    scale: 0.55 + 0.6 * c + 0.06 * pulse,
  };
}

/** How full the motion lines behind the fist are at `speedPxS`. */
export function smearAlpha(speedPxS: number): number {
  return clamp01(speedPxS / FIST.smearFullSpeed) * 0.85;
}

export type PopPhase = 'swell' | 'hold' | 'crack' | 'fall' | 'done';

export interface PopPose {
  phase: PopPhase;
  scale: number;
  alpha: number;
  /** Px down from where it began (the fall), and how far apart the halves are (0 to 1). */
  dy: number;
  spread: number;
  tilt: number;
}

/** The lost heart at the screen's middle, `ms` into its life: swells, holds, cracks in two, falls away. */
export function popPose(ms: number): PopPose {
  const p = BLOW.pop;
  if (ms < p.swellMs) {
    const k = ms / p.swellMs;
    const over = 1 + 0.18 * Math.sin(k * Math.PI);
    return {
      phase: 'swell',
      scale: (0.2 + 0.8 * (1 - (1 - k) * (1 - k))) * over,
      alpha: 1,
      dy: 0,
      spread: 0,
      tilt: 0,
    };
  }
  const a = ms - p.swellMs;
  if (a < p.holdMs) return { phase: 'hold', scale: 1.05, alpha: 1, dy: 0, spread: 0, tilt: 0 };
  const b = a - p.holdMs;
  if (b < p.crackMs) {
    const k = b / p.crackMs;
    return {
      phase: 'crack',
      scale: 1.05 + 0.1 * k,
      alpha: 1,
      dy: 0,
      spread: 0.25 * k,
      tilt: 0.1 * k,
    };
  }
  const c = b - p.crackMs;
  if (c < p.fallMs) {
    const k = c / p.fallMs;
    return {
      phase: 'fall',
      scale: 1.15 - 0.3 * k,
      alpha: 1 - k * k,
      dy: p.fallPx * k * k,
      spread: 0.25 + 0.75 * k,
      tilt: 0.1 + 0.9 * k,
    };
  }
  return { phase: 'done', scale: 0, alpha: 0, dy: p.fallPx, spread: 1, tilt: 1 };
}

/** Total life of the middle-of-screen heart pop, ms. */
export const POP_TOTAL_MS = BLOW.pop.swellMs + BLOW.pop.holdMs + BLOW.pop.crackMs + BLOW.pop.fallMs;

/** A blow's strength against a boss's: 1, or `minionShare` for a smaller source. */
export function blowShare(fromBoss: boolean): number {
  return fromBoss ? 1 : BLOW.minionShare;
}
