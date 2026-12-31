/** The duel's slot for package D4: him, gold, lunging (`bigattack/DuelLunge.ts`). */

import { DuelLunge } from '../../bigattack/DuelLunge';
import type { DuelPartMaker } from '../duel.types';

export const lungePart: DuelPartMaker | null = (host, fight) => new DuelLunge(host, fight);
