/** The Speedboat's movement: the sea comes at her, her bow throws spray, the wheel and the flag never keep still. Scenery: no hit, no aim. It is drawn over the still stage and under every body. */

import type { Scene } from 'three';

import type { Stage } from '../../diorama/dioramaRules';
import type { AmbientLike } from '../placeStages';
import { sheetOf } from './boatBake';
import { boatItems, BOAT_CARDS } from './boatParts';
import { drawSea, SEA_CARDS } from './boatSea';
import { Cards } from './Cards';

export function boatLife(scene: Scene, _sparks: unknown, low: boolean): AmbientLike {
  const cards = new Cards(scene, SEA_CARDS + BOAT_CARDS, sheetOf(low ? 0.7 : 1), 0.1);
  let seen: Stage | null = null;
  let boat: ReturnType<typeof boatItems> = [];
  let jolt = 0;
  return {
    /** A splash on the deck: she bucks. */
    scare(): void {
      jolt = 1;
    },
    step(s: Stage, dt: number, t: number): void {
      if (s !== seen) {
        seen = s;
        boat = boatItems(s, low);
      }
      jolt = Math.max(0, jolt - dt * 2);
      cards.begin();
      drawSea(cards, s, t, low);
      for (const draw of boat) draw(cards, t, jolt);
      cards.end();
    },
    destroy(): void {
      cards.destroy();
    },
  };
}
