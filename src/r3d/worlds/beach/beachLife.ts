/** The Beach's movement: the sea rolls in and drains off the sand, sails cross, palms sway, and two sandpipers run up and down with the foam. Scenery: no hit, no aim. It is drawn over the still sand and under every body. */

import type { Scene } from 'three';

import type { Stage } from '../../diorama/dioramaRules';
import type { AmbientLike } from '../placeStages';
import { PIPERS } from './beach.data';
import { pick, tallAt, xAt } from './beachKit';
import { landItems } from './beachLand';
import { drawSea, foamZ, SEA_CARDS } from './beachSea';
import { sheetOf } from './beachBake';
import { Cards } from './Cards';

const LAND_CARDS = 200;

export function beachLife(scene: Scene, _sparks: unknown, low: boolean): AmbientLike {
  const cards = new Cards(scene, SEA_CARDS + LAND_CARDS, sheetOf(low ? 0.7 : 1), 0.1);
  let seen: Stage | null = null;
  let land: ReturnType<typeof landItems> = [];
  const birds = [...Array(PIPERS.n).keys()].map((i) => ({ x: 0.1 + i * 0.11, way: 1, z: -1.4, rest: i }));
  let hurry = 0;

  const run = (s: Stage, dt: number, t: number): void => {
    hurry = Math.max(0, hurry - dt);
    birds.forEach((b, i) => {
      const to = foamZ(t, b.x, low) + PIPERS.keep * (1 + i);
      const step = to - b.z;
      b.z += step * Math.min(1, dt * 3);
      b.rest -= dt;
      const going = b.rest < 0 || hurry > 0 || Math.abs(step) > 0.03;
      if (going) b.x += b.way * PIPERS.speed * dt * (hurry > 0 ? PIPERS.flee : 1);
      if (b.rest < -4) b.rest = 1.5 + i;
      if (b.x > 0.5) b.way = -1;
      if (b.x < -0.25) b.way = 1;
      const h = tallAt(s, pick(s, PIPERS.h), b.z);
      const step2 = going && Math.floor(t * 9 + i) % 2 === 1;
      cards.stand(step2 ? 'piper_b' : 'piper_a', xAt(s, b.x, b.z), s.floorY, b.z * s.d, h, { flip: b.way < 0 });
    });
  };

  return {
    /** A splash on the beach: the birds run for it. */
    scare(): void {
      hurry = 1.4;
    },
    step(s: Stage, dt: number, t: number): void {
      if (s !== seen) {
        seen = s;
        land = landItems(s, low);
      }
      cards.begin();
      drawSea(cards, s, t, low);
      run(s, dt, t);
      for (const it of land) it.draw(cards, t);
      cards.end();
    },
    destroy(): void {
      cards.destroy();
    },
  };
}
