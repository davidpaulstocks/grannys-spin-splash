/** The duel's slot for package D3: his one shield with three cracks (`skill/DuelShield.ts`). */

import { DuelShield } from '../../skill/DuelShield';
import type { DuelPartMaker } from '../duel.types';

/** A stage whose villain holds none bakes and draws nothing. */
export const shieldPart: DuelPartMaker | null = (host, fight) =>
  fight.plan.shield ? new DuelShield(host, fight) : {};
