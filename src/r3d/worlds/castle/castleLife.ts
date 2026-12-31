/** The hall's quiet life: every torch and candle burns and throws its light, somebody is always raising the gate and dropping it, a suit of armour is not as empty as it looks, and swifts wheel under the roof. Scenery: no hit, no aim. */

import type { Scene } from 'three';

import { seenAt, type Stage } from '../../diorama/dioramaRules';
import { atSeen, shownAt } from '../../look/life/lifePlace';
import { MID } from '../../project';
import type { AmbientLike } from '../placeStages';
import { standing } from '../propSet';
import { BOXES, HALL, LIFE as L, THINGS_TALL, THINGS_WIDE } from './castle.data';
import { bakeLive } from './castleBake';
import { Cards } from './castleCards';
import { throneAt } from './castleFloor';
import { hallOf, pick } from './castleKit';
import { flameAt, gateLength, gateUp, peepAt } from './castleRules';
import { CANDLES } from './castleThings';

/** Drawn over the hall and under every body (nothing here tests depth). */
const BEHIND = 0.1;
const between = ([a, b]: readonly [number, number]): number => a + Math.random() * (b - a);
const BIRD_Z = -1.3;

interface Fire {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** The flame's height. */
  readonly h: number;
  /** A torch hangs under it. */
  readonly torch: boolean;
}

/** Every flame of the hall: the candles on their stands, the torches on the columns and beside the throne. */
export function firesOf(s: Stage, low: boolean): readonly Fire[] {
  const out: Fire[] = [];
  const h = hallOf(s);
  const t = throneAt(s);
  for (const d of [-1, 1])
    out.push({ x: d * t.h * 0.72, y: t.y + t.h * 0.62, z: h.back + 2, h: t.h * 0.3, torch: true });
  for (let i = 1; i <= h.pairs; i++)
    for (const d of [-1, 1])
      if (!low || d > 0)
        out.push({
          x: d * (h.x - h.out - h.wide / 2),
          y: h.floor + (h.top - h.floor) * HALL.torch.up,
          z: h.back + i * h.bay + 1,
          h: (h.top - h.floor) * pick(s, HALL.torch.h),
          torch: true,
        });
  for (const p of pick(s, { tall: THINGS_TALL, wide: THINGS_WIDE })) {
    if (p.prop !== 'stand' || (low && p.extra)) continue;
    const at = standing(s, p);
    const sw = (at.h * BOXES.stand[2]) / BOXES.stand[3];
    for (const [dx, top] of CANDLES)
      out.push({
        x: at.x + (p.flip ? -dx : dx) * sw,
        y: at.y + at.h * (1 - top) - 1,
        z: at.z + 1,
        h: at.h * 0.1,
        torch: false,
      });
  }
  return out;
}

export function castleLife(scene: Scene, _sparks: unknown, low: boolean): AmbientLike {
  const art = bakeLive(low ? 0.7 : 1);
  const cards = new Cards(scene, 48, art, BEHIND, false);
  const light = new Cards(scene, 24, art, BEHIND + 0.02, true);
  let lift = -between(L.gate.everyS) / 2;
  let peep = -1;
  let nap = between(L.armour.everyS);

  /** The suit that is awake: the last one down the right-hand side. */
  const suit = (s: Stage): ReturnType<typeof standing> => {
    const all = pick(s, { tall: THINGS_TALL, wide: THINGS_WIDE }).filter(
      (p) => p.prop === 'armour',
    );
    return standing(s, all[all.length - 1] ?? { prop: 'armour', x: 0.6, z: -1.2, h: 0.1 });
  };

  return {
    /** A splash near the suit of armour startles whoever is in it. */
    scare(s: Stage, x: number, y: number): void {
      const a = suit(s);
      const p = shownAt(s, a.x, a.y + a.h * 0.6, a.z / s.d);
      if (peep < 0 && Math.hypot(MID.x + p.x - x, MID.y - p.y - y) < L.armour.near) peep = 0;
    },
    step(s: Stage, dt: number, t: number): void {
      cards.begin();
      light.begin();
      const h = hallOf(s);
      // The gate, in the second bay of the right wall.
      lift += dt;
      if (lift > gateLength()) lift = -between(L.gate.everyS);
      const up = gateUp(lift) * L.gate.share;
      const [tall, half] = [(h.top - h.floor) * 0.5, h.bay * 0.29];
      const mid = h.back + (HALL.right.indexOf('bay_gate') + 0.5) * h.bay;
      const [gx, foot, top] = [h.x - 1, h.floor + tall * up, h.floor + tall];
      cards.put(
        'gate',
        [
          [gx, top, mid - half],
          [gx, top, mid + half],
          [gx, foot, mid + half],
          [gx, foot, mid - half],
        ],
        [0.86, 0.8, 0.92],
        1,
        up,
      );
      // The column between it and the eye, stood up again before it.
      const [zc, x1] = [h.back + 2 * h.bay, h.x - h.out - h.wide];
      const deep = h.wide * 0.9;
      cards.put(
        'plain',
        [
          [x1, h.top, zc - deep],
          [x1, h.top, zc],
          [x1, h.floor, zc],
          [x1, h.floor, zc - deep],
        ],
        [0.8, 0.74, 0.84],
      );
      cards.put(
        'column',
        [
          [x1, h.top, zc],
          [x1 + h.wide, h.top, zc],
          [x1 + h.wide, h.floor, zc],
          [x1, h.floor, zc],
        ],
        [1, 0.96, 0.98],
      );

      const n = low ? L.birds.low : L.birds.full;
      const bh = (pick(s, L.birds.h) * s.height) / seenAt(BIRD_Z);
      for (let i = 0; i < n; i++) {
        const q = t * 0.5 + i * 2.2;
        const at = atSeen(
          s,
          0.52 * Math.sin(q) + 0.1 * Math.sin(q * 2.7 + i),
          0.68 + 0.05 * Math.sin(q * 1.6 + i),
          BIRD_Z,
        );
        const beat = 0.62 + 0.38 * Math.sin(t * L.birds.flap + i * 2);
        cards.stand('swift', at.x, at.y, at.z, bh * 1.7, bh * beat, -0.4 * Math.cos(q));
      }

      firesOf(s, low).forEach((f, i) => {
        const l = flameAt(i, t);
        if (f.torch) cards.stand('torch', f.x, f.y - f.h * 1.75, f.z, f.h * 0.92, f.h * 1.95);
        cards.stand('flame', f.x, f.y, f.z, f.h * L.flame.w * l.wide, f.h * l.tall, l.lean);
        const g = f.h * (f.torch ? L.flame.glow : L.flame.glow * 1.3);
        light.stand(
          'glow',
          f.x,
          f.y + f.h * 0.4 - g / 2,
          f.z,
          g,
          g,
          0,
          l.light * (f.torch ? 0.6 : 0.34),
        );
      });

      if (peep < 0) {
        if ((nap -= dt) <= 0) peep = 0;
      } else if ((peep += dt) > L.armour.forS) {
        peep = -1;
        nap = between(L.armour.everyS);
      }
      const look = peepAt(peep);
      if (look.open > 0) {
        const a = suit(s);
        const w = (a.h * BOXES.armour[2]) / BOXES.armour[3];
        cards.stand(
          'peeper',
          a.x + (a.flip ? -0.02 : 0.02) * w + look.rattle * w * 0.03,
          a.y + a.h * 0.72,
          a.z + 2,
          w * 0.4,
          a.h * 0.115 * look.open,
        );
      }
      cards.end();
      light.end();
    },
    destroy(): void {
      cards.destroy();
      light.destroy();
      art.dispose();
    },
  };
}
