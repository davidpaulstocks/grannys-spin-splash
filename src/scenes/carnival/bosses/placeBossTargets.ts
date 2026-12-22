/** The target defs that draw the place bosses (kept out of targets.data.ts so that file stays the painters'; `targetDef` finds them). */

import { SPRITE_KEYS } from '../../../assets/keys';
import type { TargetDef } from '../targets.data';
import { DEFAULT_BOSS_PX, PLACE_BOSSES } from './placeBosses.data';
import { asVisitorId } from './villains.data';

const BOSS_SPEED = 90;
const key = (file: string): string => SPRITE_KEYS.visitor(asVisitorId(file));

/** One def per place boss that has no def of its own: a giant, `boss: true`, hovering; a villain also carries its poses. */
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
    ...(b.poses
      ? {
          poses: {
            idle: key(b.poses.idle),
            windup: key(b.poses.windup),
            hurt: key(b.poses.hurt),
            ...(b.poses.defeated ? { defeated: key(b.poses.defeated) } : {}),
            ...(b.poses.laugh ? { laugh: key(b.poses.laugh) } : {}),
          },
        }
      : {}),
  }),
);
