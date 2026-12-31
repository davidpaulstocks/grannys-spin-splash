/**
 * Antarctica's movement: the aurora, the bergs on the swell, the flag and the smoke, penguins far off that run, flop and slide into the sea, the glitter,
 * and the ice that gives it all back upside down. Scenery: no hit, no aim. It is drawn over the still stage and under every body.
 */

import type { Scene } from 'three';

import type { Stage } from '../../diorama/dioramaRules';
import type { AmbientLike } from '../placeStages';
import { SLIDERS } from './antarctica.data';
import { Cards } from './Cards';
import { sheetOf } from './iceBake';
import { campItems } from './iceCamp';
import { Mirror, pick, stand, tallAt, xAt } from './iceKit';
import { landItems, type Item } from './iceLand';
import { sliderAt } from './iceRules';
import { drawAurora, drawGlitter, drawSea, drawSheens, drawWarmth } from './iceSky';

const CARDS = 1500;

/** The wild ones at the shelf's edge. */
function sliders(s: Stage, low: boolean, clock: { readonly t: number }): Item {
  const n = low ? SLIDERS.low : SLIDERS.n;
  const h = tallAt(s, pick(s, SLIDERS.h), SLIDERS.z);
  const z = SLIDERS.z * s.d;
  return {
    z: SLIDERS.z,
    draw: (c) => {
      const { t } = clock;
      for (let i = 0; i < n; i++) {
        const p = sliderAt(i, n, t, SLIDERS.everyS / n);
        if (!p) continue;
        const x = xAt(s, SLIDERS.from + (SLIDERS.to - SLIDERS.from) * p.along, SLIDERS.z);
        if (p.a > 0)
          stand(
            c,
            p.belly ? 'slider' : 'stander',
            x,
            s.floorY + p.up * h,
            z,
            p.belly ? h * 0.7 : h,
            { a: p.a },
            p.belly ? 0 : 0.12 * Math.sin(t * 14 + i),
          );
        if (p.splash > 0)
          stand(c, 'splash', x, s.floorY, z, h * (1.4 - 0.5 * p.splash), { a: p.splash });
      }
    },
  };
}

export function iceLife(scene: Scene, _sparks: unknown, low: boolean): AmbientLike {
  const cards = new Cards(scene, CARDS, sheetOf(low ? 0.7 : 1), 0.1);
  const mirror = new Mirror(cards);
  /** The penguins' own time: it runs on while they hurry. */
  const wild = { t: 0, hurry: 0 };
  let seen: Stage | null = null;
  let items: readonly Item[] = [];
  return {
    /** A splash on the ice: they make for the sea. */
    scare(): void {
      wild.hurry = 1;
    },
    step(s: Stage, dt: number, t: number): void {
      if (s !== seen) {
        seen = s;
        items = [...landItems(s), ...campItems(s, low), sliders(s, low, wild)].sort(
          (a, b) => a.z - b.z,
        );
      }
      wild.hurry = Math.max(0, wild.hurry - dt * 0.8);
      wild.t += dt * (1 + 1.6 * wild.hurry);
      cards.begin();
      drawAurora(cards, s, t, low);
      drawSea(cards, s, t);
      drawSheens(cards, s, t);
      drawWarmth(cards, s, t);
      // The bergs stand far off in the sea: a slow device goes without them in the ice.
      mirror.begin(s);
      for (const i of items) if (!low || i.z > SLIDERS.z) i.draw(mirror, t);
      for (const i of items) i.draw(cards, t);
      drawGlitter(cards, s, t, low);
      cards.end();
    },
    destroy(): void {
      cards.destroy();
    },
  };
}
