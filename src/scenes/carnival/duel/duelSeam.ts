/**
 * The seam between the duel's packages: a slot for each one's part, and the live fight. A slot that is
 * null is skipped. The duel is played only when both the return and the open window are built, so until
 * then (and with the switch off) `activeDuel()` is null and the old fight runs untouched.
 */

import type { DuelFight } from './DuelFight';
import type { DuelPartMaker, QuestionKind } from './duel.types';

export interface DuelSeam {
  /** D1: the gold thing thrown, hit, flying back or landing. */
  returns: DuelPartMaker | null;
  /** D2: the look of the open window and of a hit in it, and his hearts. */
  window: DuelPartMaker | null;
  /** D3: the one shield. */
  shield: DuelPartMaker | null;
  /** D4: him, gold, lunging. Null: no lunge is ever asked. */
  lunge: DuelPartMaker | null;
  /** D6: the juice and the sound. */
  juice: DuelPartMaker | null;
  /** D7: the once-ever lesson and each villain's dressing. */
  dressing: DuelPartMaker | null;
}

export const duelSeam: DuelSeam = {
  returns: null,
  window: null,
  shield: null,
  lunge: null,
  juice: null,
  dressing: null,
};

/** The order the parts are told in: what moves first, then what shows it. */
export const PART_ORDER: readonly (keyof DuelSeam)[] = [
  'returns',
  'lunge',
  'shield',
  'window',
  'juice',
  'dressing',
];

/** Whether enough is built for a duel to be played. */
export const duelBuilt = (s: DuelSeam = duelSeam): boolean => !!s.returns && !!s.window;

/** The questions that can be asked. */
export const builtKinds = (s: DuelSeam = duelSeam): QuestionKind[] =>
  s.lunge ? ['throw', 'lunge'] : ['throw'];

let active: DuelFight | null = null;

/** The duel being fought, or null (the old fight's rules stand). */
export const activeDuel = (): DuelFight | null => active;

/** Set as a fight begins and ends (and by tests). */
export function setActiveDuel(f: DuelFight | null): void {
  active = f;
}
