/** The target defs that draw the place bosses (kept out of targets.data.ts so that file stays the painters'; `targetDef` finds them). */

import type { TargetDef } from '../targets.data';
import { DEFAULT_BOSS_PX, PLACE_BOSSES } from './placeBosses.data';

const BOSS_SPEED = 90;

/** One def per place boss that has no def of its own: a giant, `boss: true`, hovering. */
export const PLACE_BOSS_TARGETS: readonly TargetDef[] = PLACE_BOSSES.filter((b) => !b.existing).map(
  (b) => ({
    id: `boss_p_${b.placeId}`,
    art: { type: 'visitor', id: b.picture },
    kind: 'giant',
    behaviour: 'hover',
    size: b.sizePx ?? DEFAULT_BOSS_PX,
    hp: 0,
    shield: 0,
    speed: BOSS_SPEED,
    gold: 0,
    minWave: 1,
    weight: 0,
    boss: true,
  }),
);
