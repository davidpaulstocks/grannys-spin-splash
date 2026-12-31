/** What stands on the Beach's sand, put down farthest first over the waves: the huts, the palms with their swaying crowns, the windbreak, and the loose things. */

import type { Stage } from '../../diorama/dioramaRules';
import { HUTS, PALMS, THINGS_TALL, THINGS_WIDE, WINDBREAK, type BeachProp } from './beach.data';
import { pick, tallAt, xAt } from './beachKit';
import { shapeOf, type Cards, type Four, type P3 } from './Cards';

interface Item {
  readonly z: number;
  readonly draw: (c: Cards, t: number) => void;
}
type Hut = (typeof HUTS.tall)[number] | (typeof HUTS.wide)[number];
interface Palm {
  readonly x: number;
  readonly z: number;
  readonly h: number;
  readonly lean: number;
  readonly fronds: number;
}

/** A hut: the side the eye sees, both slopes of its roof, then its front. */
function hut(s: Stage, p: Hut): Item {
  const h = tallAt(s, p.h, p.z);
  const w = (h * HUTS.w) / 2;
  const x = xAt(s, p.x, p.z);
  const y = s.floorY;
  const z = p.z * s.d;
  const back = z - h * HUTS.deep;
  const eave = y + h * HUTS.eave;
  const out = h * HUTS.over;
  const front = z + out;
  // The eye is in the middle: it sees the side that faces it.
  const d = x > 0 ? -1 : 1;
  const slope = (k: number): Four => {
    const drop = (out * (h * (1 - HUTS.eave))) / w;
    return [
      [x, y + h * 1.03, back],
      [x, y + h * 1.03, front],
      [x + k * (w + out), eave - drop + h * 0.03, front],
      [x + k * (w + out), eave - drop + h * 0.03, back],
    ];
  };
  const tint = HUTS.sides[p.front];
  const roof = HUTS.roofs[p.front];
  const dim = (c: readonly number[], k: number): number[] => c.map((v) => v * k);
  return {
    z: p.z,
    draw: (c): void => {
      c.put('hut_side', [[x + d * w, eave, back], [x + d * w, eave, z], [x + d * w, y, z], [x + d * w, y, back]], { rgb: d < 0 ? tint : dim(tint, 0.82) });
      c.put('hut_roof', slope(1), { rgb: dim(roof, 0.84) });
      c.put('hut_roof', slope(-1), { rgb: roof });
      c.put(p.front, [[x - w, y + h, z], [x + w, y + h, z], [x + w, y, z], [x - w, y, z]]);
    },
  };
}

/** A strip along a line of points, its picture running along it: `up` px to one side, `down` to the other. */
function ribbon(c: Cards, id: BeachProp, pts: readonly P3[], wide: number, along: 'x' | 'y', rgb?: readonly number[]): void {
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) {
    const a = pts[i] as P3;
    const b = pts[i + 1] as P3;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const flip = b[0] < a[0] && along === 'x' ? -1 : 1;
    const nx = (-(b[1] - a[1]) / l) * wide * flip;
    const ny = ((b[0] - a[0]) / l) * wide * flip;
    const q: Four = [
      [a[0] + nx, a[1] + ny, a[2]],
      [b[0] + nx, b[1] + ny, b[2]],
      [b[0] - nx, b[1] - ny, b[2]],
      [a[0] - nx, a[1] - ny, a[2]],
    ];
    if (along === 'x') c.put(id, q, { cut: [i / n, (i + 1) / n], ...(rgb ? { rgb } : {}) });
    // The trunk's picture stands: each piece of it is the whole picture, narrower as it climbs.
    else c.put(id, [q[1], q[2], q[3], q[0]], rgb ? { rgb } : {});
  }
}

function palm(s: Stage, p: Palm): Item {
  const h = tallAt(s, p.h, p.z);
  const x = xAt(s, p.x, p.z);
  const z = p.z * s.d;
  const long = h * PALMS.frond;
  const halfFrond = long / shapeOf('frond') / 2;
  return {
    z: p.z,
    draw: (c, t): void => {
      const blow = Math.sin(t * 0.9 + p.x * 3) * 0.6 + Math.sin(t * 2.1) * 0.25;
      const bend = (k: number): number => x + h * (p.lean * k * k + PALMS.sway * blow * k * k * 0.5);
      const parts = 5;
      const at = (k: number): P3 => [bend(k), s.floorY + h * k, z];
      for (let i = 0; i < parts; i++) ribbon(c, 'trunk', [at(i / parts), at((i + 1.06) / parts)], (h * PALMS.trunk * (1 - (i / parts) * 0.45)) / 2, 'y');
      const [cx, cy] = at(1);
      const frond = (i: number): void => {
        const k = i / (p.fronds - 1);
        // Fanned from one side over the top to the other; the lower ones hang.
        const a = Math.PI * (1.12 - 1.24 * k) + Math.sin(t * 1.5 + i * 1.3) * PALMS.sway + blow * 0.03;
        const pts: P3[] = [[cx, cy, z]];
        let [px, py, dir] = [cx, cy, a];
        const hang = Math.cos(a) >= 0 ? -1 : 1;
        for (let j = 0; j < 4; j++) {
          px += (Math.cos(dir) * long) / 4;
          py += (Math.sin(dir) * long) / 4;
          dir += hang * (0.3 + 0.05 * Math.sin(t * 1.9 + i));
          pts.push([px, py, z]);
        }
        ribbon(c, 'frond', pts, halfFrond, 'x', i % 2 ? undefined : [0.84, 0.92, 0.86]);
      };
      // Upright ones first, the low ones at the sides over them.
      const order = [...Array(p.fronds).keys()].sort((a, b) => Math.abs(a - (p.fronds - 1) / 2) - Math.abs(b - (p.fronds - 1) / 2));
      order.forEach(frond);
      c.stand('nuts', cx, cy - h * 0.07, z, h * 0.11);
    },
  };
}

function wind(s: Stage): Item[] {
  const w = pick(s, WINDBREAK);
  const at = w.stakes.map(([x = 0, z = 0]) => ({ x: xAt(s, x, z), z }));
  const h = tallAt(s, w.h, at[0]?.z ?? 0);
  return at.map((p, i): Item => {
    const n = at[i + 1];
    return {
      z: n ? Math.min(p.z, n.z) : p.z,
      draw: (c, t): void => {
        const top = s.floorY + h * 0.94;
        if (n) {
          // The cloth fills and slackens a little between its stakes.
          const puff = Math.sin(t * 1.3 + i) * h * 0.05;
          const m: P3 = [(p.x + n.x) / 2 + puff, 0, ((p.z + n.z) / 2) * s.d];
          const low = s.floorY + h * 0.06;
          const shade = n.z > p.z ? [1, 1, 1] : [0.86, 0.84, 0.92];
          const a: P3 = [p.x, 0, p.z * s.d];
          const b: P3 = [n.x, 0, n.z * s.d];
          for (const [l, r, cut] of [[a, m, [0, 0.5]], [m, b, [0.5, 1]]] as const)
            c.put('windbreak', [[l[0], top, l[2]], [r[0], top, r[2]], [r[0], low, r[2]], [l[0], low, l[2]]], { cut, rgb: shade });
        }
        c.stand('stake', p.x, s.floorY, p.z * s.d, h * 1.12);
      },
    };
  });
}

/** Everything standing on the sand for this view, farthest first. */
export function landItems(s: Stage, low: boolean): readonly Item[] {
  const things = (s.tall ? THINGS_TALL : THINGS_WIDE)
    .filter((p) => !p.flat && !(low && p.extra))
    .map((p): Item => ({
      z: p.z,
      draw: (c): void => c.stand(p.prop, xAt(s, p.x, p.z), s.floorY, p.z * s.d, tallAt(s, p.h, p.z), p.flip ? { flip: true } : {}),
    }));
  const palms = pick(s, PALMS).map((p) => palm(s, p));
  const huts = pick(s, HUTS).map((p) => hut(s, p));
  return [...huts, ...palms, ...wind(s), ...things].sort((a, b) => a.z - b.z);
}
