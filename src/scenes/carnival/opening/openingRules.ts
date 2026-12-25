/** The villain from second 0 as pure timelines (unit-tested by `tests/unit/openingRules.test.ts`). Numbers in `opening.data.ts`. */

import { GAG, PAYOFF } from './opening.data';

const clamp01 = (k: number): number => Math.min(1, Math.max(0, k));
/** Smooth in-out, 0 to 1. */
export const smooth = (k: number): number => {
  const c = clamp01(k);
  return c * c * (3 - 2 * c);
};

/** Where the gag stands at `t` ms of the scene's clock. */
export interface GagAt {
  /** He is drawn at all. */
  readonly villain: boolean;
  /** 0 to 1 along the cage's flight to the corner (0: still under his arm). */
  readonly cageK: number;
  /** The flying cage is drawn (until it has landed and settled). */
  readonly cage: boolean;
  /** 0 to 1 through the landing's squash and settle (0 before landing). */
  readonly settleK: number;
  /** The corner cage is in place: the corner's own clock runs from `landMs`. */
  readonly landed: boolean;
  /** Each padlock 0 to 1 through its drop onto its pip's place. */
  readonly drops: readonly number[];
  /** Padlocks fully on so far (each clanks once as it lands). */
  readonly clanked: number;
  /** The corner's pips have taken over (the cage is no longer held). */
  readonly pipsOwn: boolean;
  /** My padlocks' opacity (they fade as the pips take over). */
  readonly lockAlpha: number;
  /** 0 to 1 through his wave at the player, -1 outside it. */
  readonly waveK: number;
  /** 0 to 1 through his flap away (0 before). */
  readonly exitK: number;
  /** Everything of the gag is over. */
  readonly over: boolean;
}

export function gagAt(t: number): GagAt {
  const g = GAG;
  const cageK = clamp01((t - g.swingFromMs) / (g.landMs - g.swingFromMs));
  const landed = t >= g.landMs;
  const settleK = landed ? clamp01((t - g.landMs) / g.settleMs) : 0;
  const drops = g.locksAtMs.map((at) => clamp01((t - at) / g.lockDropMs));
  const clanked = drops.filter((d) => d >= 1).length;
  const pipsOwn = t >= g.pipsFromMs;
  const lockAlpha = pipsOwn ? 1 - clamp01((t - g.pipsFromMs) / g.lockFadeMs) : 1;
  const waveK =
    t >= g.gestureFromMs && t < g.gestureToMs
      ? (t - g.gestureFromMs) / (g.gestureToMs - g.gestureFromMs)
      : -1;
  const exitK = clamp01((t - g.exitFromMs) / (g.exitToMs - g.exitFromMs));
  const villain = t < g.exitToMs;
  return {
    villain,
    cageK,
    cage: !landed || settleK < 1,
    settleK,
    landed,
    drops,
    clanked,
    pipsOwn,
    lockAlpha,
    waveK,
    exitK,
    over: !villain && pipsOwn && lockAlpha <= 0,
  };
}

/**
 * The corner cage's story clock (the clock `ArcStage` reads) at `t`: 0 until the cage lands, then held at
 * `landedAt` (the cage in place, the colour not yet draining) until his first bang at `drainFrom`, from
 * when it runs on, so the place drains only once he has come back, never during the first throws.
 */
export function cornerClock(t: number, landedAt: number, drainFrom: number | null): number {
  if (t < GAG.landMs) return 0;
  return drainFrom === null ? landedAt : landedAt + Math.max(0, t - drainFrom);
}

/**
 * Whether the payoff starts, `waitMs` after wave 1 was over, the first padlock having popped at `lockAt`
 * (null: not yet). A level-up badge on its way into the launcher (`badgeUp`) is never talked over, unless
 * the wait has reached `PAYOFF.hardMaxMs`.
 */
export function payoffStarts(waitMs: number, lockAt: number | null, badgeUp = false): boolean {
  if (waitMs >= PAYOFF.hardMaxMs) return true;
  if (badgeUp) return false;
  if (waitMs >= PAYOFF.waitLockMaxMs) return true;
  return lockAt !== null && waitMs - lockAt >= PAYOFF.afterLockMs;
}

/** The cage's squash as it lands: vertical scale (1 is plain), `depth` at the hit, back to 1 by the end of the settle. */
export function landSquash(settleK: number, depth: number): number {
  if (settleK <= 0 || settleK >= 1) return 1;
  // Down at once, a small rebound past 1, settle.
  return 1 - depth * Math.cos(settleK * Math.PI * 1.5) * (1 - settleK);
}

/** Where the payoff stands `t` ms after it began. */
export interface PayoffAt {
  /** 0 to 1 through his swoop back. */
  readonly swoopK: number;
  /** His lunge at the cage now, 0 to 1 and back (0 outside a bang). */
  readonly lunge: number;
  /** Bangs landed so far. */
  readonly taps: number;
  /** The banner and the hand are due. */
  readonly banner: boolean;
  /** 0 to 1 through his flap away. */
  readonly exitK: number;
  /** Wave 2 may come. */
  readonly released: boolean;
  /** He has gone and nothing of the payoff is drawn. */
  readonly done: boolean;
}

export function payoffAt(t: number): PayoffAt {
  const p = PAYOFF;
  let lunge = 0;
  let taps = 0;
  for (const at of p.tapsAtMs) {
    // The lunge peaks at the bang itself.
    const k = (t - (at - p.tapMs / 2)) / p.tapMs;
    if (k >= 0 && k < 1) lunge = Math.max(lunge, Math.sin(k * Math.PI));
    if (t >= at) taps++;
  }
  return {
    swoopK: clamp01(t / p.swoopMs),
    lunge,
    taps,
    banner: t >= p.bannerAtMs,
    exitK: clamp01((t - p.exitFromMs) / (p.exitToMs - p.exitFromMs)),
    released: t >= p.releaseAtMs,
    done: t >= p.exitToMs,
  };
}

/** The whole payoff's length, ms (the owner's limit is two seconds). */
export function payoffMs(): number {
  return Math.max(PAYOFF.exitToMs, PAYOFF.releaseAtMs);
}
