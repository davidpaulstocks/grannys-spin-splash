/** The coins a freed place pays, banked and saved at once (shared by the map ride and the live hand-over); Poki's funnel hears the place complete. */

import { placeCompleted } from '../../../systems/funnel';
import { saveManager } from '../../../systems/SaveManager';
import { completionBonus } from './completeRules';

/** What was banked: the bank before the bonus, and the bonus. */
export interface Banked {
  readonly vault: number;
  readonly bonus: number;
}

/** Banks place number `n`'s completion bonus (once per call) and reports it to the funnel. */
export function bankCompletion(placeId: string, n: number): Banked {
  placeCompleted(placeId);
  const save = saveManager.load();
  const bonus = completionBonus(n);
  saveManager.save({ ...save, vault: save.vault + bonus });
  return { vault: save.vault, bonus };
}
