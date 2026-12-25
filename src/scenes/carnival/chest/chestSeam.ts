/**
 * The chest package's seams, kept apart so its hooks elsewhere are one line each (no Phaser here):
 * `hold` (the boss host asks it before the cage takes the stage: a chest due opens first), `cardsFrom`
 * (PICK's cards rise out of the chest while it is set), and `cardTarget` (where the musician card flies
 * once the singer is freed: the corner cage, until a band strip names its own spot).
 */

export interface Pt {
  readonly x: number;
  readonly y: number;
}

export const chestSeam: {
  /** The villain's fall is over: true when a chest opening takes `go` (the cage's finale) and runs it when done. */
  hold: ((go: () => void) => boolean) | null;
  /** While set, PICK's two cards spring out of this point (the open chest). */
  cardsFrom: Pt | null;
} = { hold: null, cardsFrom: null };

let _cardTarget: (() => Pt | null) | null = null;

/** A band strip (`fp-purpose`) may name where a freed musician's card lands; null falls back to the corner cage. */
export function setMusicianCardTarget(fn: (() => Pt | null) | null): void {
  _cardTarget = fn;
}

/** Where the musician card flies: the band strip's spot when one is set, else `fallback` (the corner cage). */
export function musicianCardTarget(fallback: Pt): Pt {
  return _cardTarget?.() ?? fallback;
}
