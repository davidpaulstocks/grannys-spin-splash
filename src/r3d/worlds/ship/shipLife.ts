/** The Pirate Ship's movement: the sea and its horizon lean and lift as the ship rolls, swells come on, a dolphin leaps, the big sail fills, and whatever hangs swings (the bunting, the lantern, the pennant); two gulls sit on the rail till water falls near. Scenery: no hit, no aim. The deck itself never moves, so the aim stays true. */

import type { Scene } from 'three';

import type { Stage } from '../../diorama/dioramaRules';
import { BACK_ORDER, StageSplit } from '../../look/life/env/StageSplit';
import { shownAt } from '../../look/life/lifePlace';
import { MID } from '../../project';
import type { AmbientLike } from '../placeStages';
import { Cards } from './Cards';
import { rollAt } from './rollRules';
import { GULL, PERCHES } from './ship.data';
import { pick, railAt, railH, tallAt } from './shipKit';
import { sheetOf } from './shipBake';
import { drawRig, RIG_CARDS } from './shipRig';
import { drawSea, SEA_CARDS } from './shipSea';

/** The sea is drawn after what lies farther than this (the sky) and before the deck. */
const SEA_AT = -2.19;

export function shipLife(scene: Scene, _sparks: unknown, low: boolean): AmbientLike {
  const sheet = sheetOf(low ? 0.7 : 1);
  const sea = new Cards(scene, SEA_CARDS, sheet, BACK_ORDER + 1);
  const rig = new Cards(scene, RIG_CARDS + PERCHES.length, sheet, 0.1);
  const split = new StageSplit(scene);
  const away = PERCHES.map(() => 0);

  const gulls = (s: Stage, dt: number, t: number): void =>
    PERCHES.forEach((p, i) => {
      const gone = (away[i] = Math.max(0, (away[i] ?? 0) - dt));
      const at = railAt(s, p.at, p.side);
      const h = tallAt(s, pick(s, GULL.h), at.z);
      // Off with a hop and a sweep, and back the same way.
      const k = Math.min(1, Math.min(GULL.awayS - gone, gone) / 1.1);
      const out = gone > 0 ? Math.max(0, k) : 0;
      if (out >= 1) return;
      const flap = out > 0 ? 0.7 + 0.45 * Math.sin(t * 22) : 1;
      const [x, y] = [at.x + p.side * out * s.width * 0.5, s.floorY + railH(s) + out * s.height * 0.3 + (out ? 0 : Math.abs(Math.sin(t * 0.9 + i * 2)) * h * 0.04)];
      rig.stand('gull', x, y, at.z * s.d, h * flap, { flip: p.side > 0, a: 1 - out ** 4 });
    });

  return {
    scare(s: Stage, x: number, y: number): void {
      PERCHES.forEach((p, i) => {
        const at = railAt(s, p.at, p.side);
        const seen = shownAt(s, at.x, s.floorY + railH(s), at.z);
        if ((away[i] ?? 0) <= 0 && Math.hypot(MID.x + seen.x - x, MID.y - seen.y - y) < GULL.wake) away[i] = GULL.awayS;
      });
    },
    step(s: Stage, dt: number, t: number): void {
      split.update(s, SEA_AT);
      const roll = rollAt(t);
      sea.begin();
      drawSea(sea, s, t, roll, low);
      sea.end();
      rig.begin();
      drawRig(rig, s, t, roll);
      gulls(s, dt, t);
      rig.end();
    },
    destroy(): void {
      split.destroy();
      sea.destroy();
      rig.destroy();
    },
  };
}
