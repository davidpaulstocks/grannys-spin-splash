/**
 * The launcher prize as pure rules (unit-tested; docs/CARNIVAL_VERB_DESIGN.md idea 2): every padlock
 * broken hands Granny the next launcher up the ladder, three a world, so the collection grows by play
 * alone and the shot itself changes about every forty seconds. No coins are spent and nothing is ever
 * taken back.
 */

/** Padlocks a world's cage has: one launcher each. */
export const PRIZES_PER_WORLD = 3;

/** A prize's show: when it pops (ms after it starts), how long the pop and the flight take, and when the flight begins. */
export interface PrizeShow {
  readonly popAtMs: number;
  readonly popMs: number;
  readonly flyAtMs: number;
  readonly flyMs: number;
}

/** The rescue's prize, in the FREE! wrap-up: it pops out beside the freed singer, is held up, then flies into Granny's hands. */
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
  /** The fetch of the next launchers' pictures waits this long into a world (the world's own go first), ms. */
  prefetchMs: 3500,
} as const;

/**
 * A padlock's prize, in the middle of play: out of the cracked padlock at once, held up for a
 * moment while the world runs slow, then into her hands. About a second, and a press sends it on
 * its way sooner (never before it has been seen: `skipFromMs`).
 */
export const PADLOCK_SHOW = {
  popAtMs: 0,
  popMs: 240,
  flyAtMs: 700,
  flyMs: 360,
  /**
   * A press from here on ends the hold and starts the flight. A chaining player presses all the time,
   * so this is late enough that the prize is seen held up before it flies (it was 300: nobody noticed).
   */
  skipFromMs: 600,
  /** Where it is held up: this share of the way from the padlock to the middle of the field's upper half. */
  towardCentre: 0.7,
  /** The picture's width while held up, as a share of the view's shorter side, and its limits, px. */
  heldShare: 0.3,
  heldMinPx: 190,
  heldMaxPx: 250,
  /** The rays behind it turn this fast, rad/s. */
  raysSpin: 1.6,
} as const;

/** The next launcher up `ladder` for a player who owns `owned`, or null when every one is owned. */
export function nextLauncherId(owned: readonly string[], ladder: readonly string[]): string | null {
  return ladder.find((id) => !owned.includes(id)) ?? null;
}

/** The next `n` launchers up `ladder` that `owned` lacks, lowest first (fewer when the ladder runs out). */
export function nextLaunchers(
  owned: readonly string[],
  ladder: readonly string[],
  n: number,
): string[] {
  return ladder.filter((id) => !owned.includes(id)).slice(0, Math.max(0, n));
}

/** What a save needs for a prize to be written into it. */
export interface PrizeSave {
  readonly unlockedGuns: readonly string[];
  readonly selectedGunId: string;
}

/** The save after the prize: the launcher owned (once, never twice) and in Granny's hands. */
export function withPrize<T extends PrizeSave>(save: T, id: string): T {
  const owned = save.unlockedGuns.includes(id) ? save.unlockedGuns : [...save.unlockedGuns, id];
  return { ...save, unlockedGuns: owned, selectedGunId: id };
}

/** How many of a cage's padlocks have paid their launcher, and in which round of the world. */
export interface PrizeCount {
  readonly round: number;
  readonly paid: number;
}

export const NO_PRIZES: PrizeCount = { round: 0, paid: 0 };

/**
 * The launchers owed now that `broken` padlocks are off the cage in `round`: one for every padlock
 * that has not paid yet. A retried boss keeps its round, so padlocks that come back (or break again)
 * pay nothing twice; a new round (the encore at the journey's end) starts the count again.
 */
export function prizesOwed(
  count: PrizeCount,
  round: number,
  broken: number,
): { owed: number; count: PrizeCount } {
  const paid = round === count.round ? count.paid : 0;
  const now = Math.min(PRIZES_PER_WORLD, Math.max(0, Math.floor(broken)));
  const owed = Math.max(0, now - paid);
  return { owed, count: { round, paid: Math.max(paid, now) } };
}

/**
 * How the ladder lasts the journey: a new player owns the first launcher and wins one at each of
 * `worlds` x 3 padlocks; what is still unwon after the last world is won in the encore there.
 */
export function ladderPlan(
  ladderLength: number,
  worlds: number,
  ownedAtStart = 1,
): { onJourney: number; inEncore: number } {
  const toWin = Math.max(0, ladderLength - ownedAtStart);
  const onJourney = Math.min(toWin, worlds * PRIZES_PER_WORLD);
  return { onJourney, inEncore: toWin - onJourney };
}

export type PrizePhase = 'wait' | 'pop' | 'held' | 'fly' | 'landed';

/** Where the prize is in its show `tMs` in: its phase and how far through it (0 to 1). */
export function prizeBeat(
  tMs: number,
  s: PrizeShow = PRIZE_SHOW,
): { phase: PrizePhase; k: number } {
  if (tMs < s.popAtMs) return { phase: 'wait', k: 0 };
  if (tMs < s.popAtMs + s.popMs) return { phase: 'pop', k: (tMs - s.popAtMs) / s.popMs };
  if (tMs < s.flyAtMs) return { phase: 'held', k: 1 };
  if (tMs < s.flyAtMs + s.flyMs) return { phase: 'fly', k: (tMs - s.flyAtMs) / s.flyMs };
  return { phase: 'landed', k: 1 };
}

/**
 * The show's clock after a press at `tMs`: a held prize is sent on its way at once (the clock jumps
 * to the flight's start); earlier than `skipFromMs` (it has not been seen yet) or once flying, a
 * press changes nothing.
 */
export function skipTo(tMs: number, s: PrizeShow & { readonly skipFromMs: number }): number {
  return tMs >= s.skipFromMs && tMs < s.flyAtMs ? s.flyAtMs : tMs;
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

/**
 * The gold pulse where a won launcher lands in her hands: three beats over a second, each a swell of
 * gold rays and a ring. `raysPx` is the rays' width at the top of a beat.
 */
export const PRIZE_PULSE = {
  beats: 3,
  beatMs: 380,
  raysPx: 320,
  ringScale: 1.8,
  spin: 1.2,
} as const;

/** A prize whose picture is still on its way waits this long for it before it simply lands in her hands, ms. */
export const PRIZE_ART_WAIT_MS = 1500;

/** The pulse at `tMs` after landing: which beat, the rays' scale (0 to 1) and alpha; null once it is over. */
export function pulseAt(tMs: number): { beat: number; scale: number; alpha: number } | null {
  const beat = Math.floor(tMs / PRIZE_PULSE.beatMs);
  if (tMs < 0 || beat >= PRIZE_PULSE.beats) return null;
  const k = (tMs - beat * PRIZE_PULSE.beatMs) / PRIZE_PULSE.beatMs;
  const fade = 1 - beat / PRIZE_PULSE.beats;
  return { beat, scale: 0.55 + 0.45 * Math.sin(k * Math.PI), alpha: fade * (1 - k * 0.6) };
}
