/** What moves by itself in the Mountains: clouds going over and their shadows on the grass, the cable car's cabins going up and down, smoke from the chalet, light on the stream, a butterfly or two that will not be splashed. Scenery: no hit, no aim. */

import type { Scene } from 'three';

import { seenAt, type Stage } from '../../diorama/dioramaRules';
import { atSeen, onLawn, shownAt } from '../../look/life/lifePlace';
import { MID } from '../../project';
import type { AmbientLike } from '../placeStages';
import { Cards } from './mtCards';
import { bakeSheet } from './mtBake';
import { HOUSES, LIFE as L, CABLE, STREAM } from './mountains.data';
import { housed } from './mtHouse';
import { pick, spotOn, type P3 } from './mtKit';
import { cabinAt, smokeAt } from './mtRules';
import { ropeAt } from './mtSet';

/** Drawn over the still stage and under every body (nothing here tests depth). */
const BEHIND = 0.1;
/** How far past the screen's side a cloud starts and ends, in half-widths. */
const PAST = 1.7;
const fract = (v: number): number => v - Math.floor(v);

export function mountainsLife(scene: Scene, _sparks: unknown, low: boolean): AmbientLike {
  const art = bakeSheet(low ? 0.5 : 0.7);
  const cards = new Cards(scene, 48, art, BEHIND);
  /** Each butterfly's fright, 1 falling to 0. */
  const fright = [0, 0, 0];
  const butterfly = (s: Stage, i: number, t: number): { x: number; y: number; z: number } => {
    const f = fright[i] ?? 0;
    const q = t * 0.42 + i * 2.1;
    const z = L.butterflies.z - i * 0.16;
    const p = onLawn(s, 0.62 * Math.sin(q) + 0.16 * Math.sin(q * 3.1 + i), z);
    return {
      x: p.x,
      y: p.y + (s.height / p.k) * (0.05 + 0.02 * Math.sin(q * 5 + i) + 0.12 * f),
      z: p.z,
    };
  };
  let last = 0;

  return {
    scare(s: Stage, x: number, y: number): void {
      for (let i = 0; i < fright.length; i++) {
        const b = butterfly(s, i, last);
        const p = shownAt(s, b.x, b.y, b.z / s.d);
        if (Math.hypot(MID.x + p.x - x, MID.y - p.y - y) < L.butterflies.shy) fright[i] = 1;
      }
    },
    step(s: Stage, dt: number, t: number): void {
      last = t;
      cards.begin();
      for (const c of L.clouds) {
        const k = fract(t / c.forS + c.at);
        const at = atSeen(s, (k * 2 - 1) * PAST, c.y, c.z);
        const h = (pick(s, c.h) * s.height) / at.k;
        // They come and go at the edges, where the eye may slide past the picture.
        cards.stand('cloud', at.x, at.y - h / 2, at.z, h, {
          a: c.a * Math.min(1, 8 * k, 8 * (1 - k)),
        });
      }
      // The cabins, and whatever stands before them stays before them: the wire is behind the rim.
      const cabins = low ? CABLE.cabins.low : CABLE.cabins.full;
      const ch = (pick(s, CABLE.cabins.h) * s.height) / seenAt(CABLE.z);
      for (let i = 0; i < cabins; i++) {
        const c = cabinAt(t, i, cabins);
        const [x, y, z] = ropeAt(s, 0.03 + 0.94 * c.t);
        cards.stand('gondola', x, y - ch * 0.95, z + 1, ch, { flip: c.back });
      }
      const g = housed(s, HOUSES.chalet);
      const n = low ? L.smoke.low : L.smoke.full;
      for (let i = 0; i < n; i++) {
        const p = smokeAt(fract(t / L.smoke.forS + i / n), i);
        const size = p.size * g.h;
        cards.stand(
          'puff',
          g.chimney[0] + p.side * g.h,
          g.chimney[1] + p.up * g.h - size / 2,
          g.chimney[2],
          size,
          { a: p.alpha },
        );
      }
      // The clouds' shadows slide over the grass.
      const shades = low ? L.shade.low : L.shade.full;
      for (let i = 0; i < shades; i++) {
        const k = fract(t / L.shade.forS + i / shades + 0.2);
        const at = onLawn(s, (k * 2 - 1) * 2.4, -0.95 + i * 0.6);
        const w = (L.shade.size * s.width) / 2 / at.k;
        const p = (dx: number, dz: number): P3 => [
          at.x + dx * w,
          s.floorY + 1.2,
          at.z + dz * w * 0.5,
        ];
        cards.put('shade', [p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)], {
          a: L.shade.a * Math.min(1, 6 * k, 6 * (1 - k)),
        });
      }
      const path = pick(s, STREAM);
      const m = low ? L.glints.low : L.glints.full;
      for (let i = 0; i < m; i++) {
        const k = fract(t / L.glints.forS + i / m);
        const at = spotOn(s, path, 0.04 + 0.9 * k);
        const size = at.half * (0.36 + 0.3 * Math.abs(Math.sin(t * 5 + i * 2.3)));
        cards.stand(
          'glint',
          at.x + at.half * 0.6 * Math.sin(i * 2.4 + t * 0.7),
          s.floorY + 2,
          at.z,
          size,
          { a: 0.5 + 0.5 * Math.sin(t * 6 + i * 1.9) },
        );
      }
      const flies = low ? L.butterflies.low : L.butterflies.full;
      for (let i = 0; i < flies; i++) {
        fright[i] = Math.max(0, (fright[i] ?? 0) - dt * 0.6);
        const b = butterfly(s, i, t);
        const h = (pick(s, L.butterflies.h) * s.height) / seenAt(b.z / s.d);
        const beat = 0.35 + 0.65 * Math.abs(Math.sin(t * (9 + 9 * (fright[i] ?? 0)) + i));
        cards.stand('butterfly', b.x, b.y, b.z, h, { wide: beat });
      }
      cards.end();
    },
    destroy(): void {
      cards.destroy();
      art.dispose();
    },
  };
}
