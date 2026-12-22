/**
 * The launcher prize as pure rules (unit-tested; docs/CARNIVAL_VERB_DESIGN.md idea 2): every singer
 * freed hands Granny the next launcher up the ladder, so the collection grows by play alone and the
 * shot itself changes every world. No coins are spent and nothing is ever taken back.
 */

/** The prize's beats, ms into the FREE! wrap-up: it pops out beside the freed singer, is held up, then flies into Granny's hands. */
export const PRIZE_SHOW = {
  popAtMs: 900,
  popMs: 320,
  flyAtMs: 2700,
  flyMs: 520,
  /** How far the pop overshoots its size before settling. */
  overshoot: 0.22,
  /** The picture's width while held up and once in her hands, px. */
  heldPx: 230,
  handsPx: 170,
  /** Where it is held up, from the screen's centre: beside the singer (upright it stands closer). */
  side: { landscape: 240, portrait: 190 },
  lift: 120,
  /** It bobs while held: px and cycles a second. */
  bobPx: 8,
  bobHz: 1.4,
  /** The fetch of the next launcher's pictures waits this long into a world (the world's own go first), ms. */
  prefetchMs: 3500,
} as const;

/** The next launcher up `ladder` for a player who owns `owned`, or null when every one is owned. */
export function nextLauncherId(owned: readonly string[], ladder: readonly string[]): string | null {
  return ladder.find((id) => !owned.includes(id)) ?? null;
}

/** What a save needs for a prize to be written into it. */
export interface PrizeSave {
  readonly unlockedGuns: readonly string[];
  readonly selectedGunId: string;
}

/** The save after the prize: the launcher owned (once) and in Granny's hands. */
export function withPrize<T extends PrizeSave>(save: T, id: string): T {
  const owned = save.unlockedGuns.includes(id) ? save.unlockedGuns : [...save.unlockedGuns, id];
  return { ...save, unlockedGuns: owned, selectedGunId: id };
}

export type PrizePhase = 'wait' | 'pop' | 'held' | 'fly' | 'landed';

/** Where the prize is in its show `tMs` into the wrap-up: its phase and how far through it (0 to 1). */
export function prizeBeat(tMs: number): { phase: PrizePhase; k: number } {
  const s = PRIZE_SHOW;
  if (tMs < s.popAtMs) return { phase: 'wait', k: 0 };
  if (tMs < s.popAtMs + s.popMs) return { phase: 'pop', k: (tMs - s.popAtMs) / s.popMs };
  if (tMs < s.flyAtMs) return { phase: 'held', k: 1 };
  if (tMs < s.flyAtMs + s.flyMs) return { phase: 'fly', k: (tMs - s.flyAtMs) / s.flyMs };
  return { phase: 'landed', k: 1 };
}

/** The share of the pop spent swelling; the rest settles back. */
const POP_PEAK_AT = 0.6;

/** The pop's scale at `k` of its length: up past full size (by the overshoot) and back to exactly 1. */
export function popScale(k: number): number {
  const c = Math.min(1, Math.max(0, k));
  const top = 1 + PRIZE_SHOW.overshoot;
  if (c < POP_PEAK_AT) return (c / POP_PEAK_AT) * top;
  return top - PRIZE_SHOW.overshoot * ((c - POP_PEAK_AT) / (1 - POP_PEAK_AT));
}
