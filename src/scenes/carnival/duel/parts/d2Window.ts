/**
 * Package D2 of the duel, the open window: a ring as he opens, his body's daze while it lasts, how each
 * hit is to be shown (`window/openNow.ts`), and the pair of hearts that goes with a round.
 */

import { dazes } from '../../../../r3d/rigged/boss/bossSeam';
import { COLOUR } from '../../../../utils/colour';
import { bossRead } from '../../bossread/bossReadOn';
import type { DuelPartMaker } from '../duel.types';
import { blowJudged } from '../window/openNow';
import { WINDOW } from '../window/window.data';

export const windowPart: DuelPartMaker | null = ({ h, boss }, fight) => ({
  on: (e) => {
    if (e.type === 'hit') blowJudged(e.open);
    else if (e.type === 'open') {
      h.fx.ring(boss.target.x, boss.target.y, WINDOW.ring, COLOUR.sunnyGold);
      h.fx.kick(true);
    } else if (e.type === 'recover' && e.spent) bossRead.row?.pairFalls?.();
  },
  update: () => {
    // A 3D body shows its own daze.
    if (fight.open) dazes(boss.target);
  },
});
