/** What moves Under the Sea: the net of light wanders over the sand, the kelp and the corals lean with the swell, two schools go round, bubbles rise, and something very big goes by far off. Scenery: no hit, no aim. Drawn over the still floor and under every body. */

import type { Scene } from 'three';

import type { Stage } from '../../diorama/dioramaRules';
import type { AmbientLike } from '../placeStages';
import { Cards, shapeOf, type P3 } from './Cards';
import { sheetOf } from './seaBake';
import { FAR, NET, SCHOOLS, VENTS } from './sea.data';
import { deep, pick, reach, tallAt, xAt } from './seaKit';
import { reefItems, type Item } from './seaReef';
import { bubbleAt, crossing, fishAt, netCorner, netShare } from './seaRules';
import { wreckMoving, wreckStill } from './seaWreck';

const MAX_CARDS = 760;

/** The net of light, layer on layer. */
function drawNet(c: Cards, s: Stage, t: number, low: boolean): void {
  for (const l of low ? NET.layers.slice(0, 1) : NET.layers) {
    const rows = Math.ceil((NET.near - NET.far) / l.size);
    const slide = ((t * l.slide) % 1) * l.size;
    const at = (i: number, j: number): { p: P3; a: number } => {
      const [dx, dz] = netCorner(i, j, t, l.wander, l.speed);
      const z = NET.far + (j + dz) * l.size;
      return { p: [((i + dx) * l.size + slide) * s.d, s.floorY + 1.5, z * s.d], a: l.a * netShare(z, NET.far, NET.near) };
    };
    for (let j = 0; j < rows; j++) {
      const half = Math.ceil(reach(s, NET.far + (j + 0.5) * l.size) / (l.size * s.d));
      for (let i = -half; i < half; i++) {
        const [a, b, d, e] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
        c.put('net', [a.p, b.p, d.p, e.p], { a: (a.a + b.a) / 2, foot: (d.a + e.a) / 2 });
      }
    }
  }
}

/** The far reef in the blue, in panels that meet, and the great shape behind it. */
function drawFar(c: Cards, s: Stage, t: number): void {
  const w = FAR.whale;
  const p = crossing(t, w.crossS, w.restS);
  if (p !== null) {
    const h = tallAt(s, pick(s, w.h), w.z);
    c.stand('whale', p * (reach(s, w.z) + h), s.floorY + tallAt(s, pick(s, w.y), w.z) + Math.sin(t * 0.4) * h * 0.08, w.z * s.d, h, { a: w.a, flip: true }, 0.05 * Math.sin(t * 0.5));
  }
  for (const r of FAR.ridge) {
    const h = tallAt(s, pick(s, r.h), r.z);
    const wide = h * shapeOf('ridge');
    const side = reach(s, r.z);
    for (let x = -side - wide * r.at, i = 0; x < side; x += wide, i++)
      c.put('ridge', [[x, s.floorY + h, r.z * s.d], [x + wide, s.floorY + h, r.z * s.d], [x + wide, s.floorY - h * 0.05, r.z * s.d], [x, s.floorY - h * 0.05, r.z * s.d]], { rgb: r.rgb, a: r.a, flip: i % 2 === 1 });
  }
}

function drawSchools(c: Cards, s: Stage, t: number, low: boolean, dart: number): void {
  for (const g of SCHOOLS) {
    const h = tallAt(s, pick(s, g.h), g.z);
    const y = s.floorY + tallAt(s, pick(s, g.y), g.z);
    const n = low ? g.low : g.n;
    for (let i = 0; i < n; i++) {
      const f = fishAt(i, g.n, t, g.lapS, g.at);
      c.stand(g.prop, xAt(s, f.x * g.reach, g.z), y + f.y * h * (1 + dart) - h / 2, g.z * s.d, h * (0.85 + 0.3 * ((i * 5) % 7) / 7), { rgb: deep(g.z, 1.05), flip: f.way < 0 }, f.turn);
    }
  }
}

function drawBubbles(c: Cards, s: Stage, t: number, low: boolean): void {
  for (const [k, v] of pick(s, VENTS).entries())
    for (let i = 0; i < v.n; i += low ? 2 : 1) {
      const b = bubbleAt(i, v.n, t + k * 3.1, v.lifeS);
      const h = tallAt(s, pick(s, VENTS.h), v.z) * b.size;
      c.stand('bubble', xAt(s, v.x, v.z) + b.side * h, s.floorY + tallAt(s, v.y + v.up * b.up, v.z), v.z * s.d + 3, h, { a: b.a });
    }
}

export function seaLife(scene: Scene, _sparks: unknown, low: boolean): AmbientLike {
  const cards = new Cards(scene, MAX_CARDS, sheetOf(low ? 0.7 : 1), 0.1);
  let seen: Stage | null = null;
  let reef: readonly Item[] = [];
  let dart = 0;
  return {
    /** A splash in the water: the schools burst apart and close up again. */
    scare(): void {
      dart = 1;
    },
    step(s: Stage, dt: number, t: number): void {
      dart = Math.max(0, dart - dt * 0.7);
      if (s !== seen) {
        seen = s;
        reef = reefItems(s, low);
      }
      cards.begin(s.d);
      drawFar(cards, s, t);
      drawNet(cards, s, t, low);
      drawSchools(cards, s, t, low, dart);
      wreckStill(s, cards);
      wreckMoving(s, cards, t);
      for (const it of reef) it.draw(cards, t);
      drawBubbles(cards, s, t, low);
      cards.end();
    },
    destroy(): void {
      cards.destroy();
    },
  };
}
