/** The boss pull hint's timing (pure, unit-tested): the hand presses, drags back, holds on the ready ring, lets go; a drop flies. */

export const PULL_HINT = {
  cycleMs: 2600,
  fadeInMs: 250,
  pullFromMs: 350,
  pullToMs: 1150,
  holdToMs: 1500,
  boltToMs: 1950,
  fadeOutFromMs: 2250,
  /** How far the hand drags back, px. */
  pullPx: 140,
} as const;

export interface PullHintFrame {
  /** The hand's opacity. */
  readonly hand: number;
  /** 0 at the press to 1 fully drawn back. */
  readonly pull: number;
  /** The ready ring shows (a full pull being held). */
  readonly ready: boolean;
  /** The drop's way from the launcher to the boss, 0 to 1, or -1 when not flying. */
  readonly bolt: number;
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const ease = (k: number): number => k * k * (3 - 2 * k);

/** The hint `tMs` into a loop. */
export function pullHintFrame(tMs: number): PullHintFrame {
  const H = PULL_HINT;
  const t = ((tMs % H.cycleMs) + H.cycleMs) % H.cycleMs;
  const fade =
    t < H.fadeInMs
      ? t / H.fadeInMs
      : t > H.fadeOutFromMs
        ? 1 - (t - H.fadeOutFromMs) / (H.cycleMs - H.fadeOutFromMs)
        : 1;
  const pull =
    t < H.pullFromMs
      ? 0
      : t < H.pullToMs
        ? ease((t - H.pullFromMs) / (H.pullToMs - H.pullFromMs))
        : t < H.holdToMs
          ? 1
          : 0;
  const bolt =
    t >= H.holdToMs && t < H.boltToMs ? (t - H.holdToMs) / (H.boltToMs - H.holdToMs) : -1;
  return {
    hand: clamp01(fade),
    pull,
    ready: t >= H.pullToMs && t < H.holdToMs,
    bolt,
  };
}

/** Whether the hint is due: enough quick lobs on the boss this fight and never taught before. */
export function hintDue(lobs: number, afterLobs: number, taught: boolean): boolean {
  return !taught && lobs >= afterLobs;
}
