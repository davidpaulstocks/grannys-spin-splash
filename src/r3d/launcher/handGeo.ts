/**
 * Granny's two gloves, one shape for each way a launcher is held (`HoldStyle`): fists stacked on a slim
 * handle, palms round the sides of a jar, fists over a bar on either side, or fists up a pair of posts.
 * Each hand's four jointed fingers go round behind what it holds, with the thumb laid over the front.
 */

import { type BufferGeometry } from 'three';

import type { P3 } from '../project';
import { PAINT } from '../r3d.data';
import { HAND, HOLDS, type HoldRow, type HoldStyle } from './hand.data';
import { ring, sweep, v, type Knot } from './sweep';

/** How a launcher is held: the way, and where each hand's grip is (the middle of what it closes on). */
export interface Hold {
  readonly style: HoldStyle;
  readonly left: P3;
  readonly right: P3;
  /** How thick the thing held is there (its radius, own units). */
  readonly girth: number;
}

/** One hand, `s` -1 left or 1 right: `at` the middle of what it holds, turned `row.turn` so its fingers go round it. */
function hand(s: number, at: P3, girth: number, row: HoldRow): BufferGeometry[] {
  const cos = Math.cos(row.turn);
  const sin = Math.sin(row.turn);
  /** A place on the hand, as if it held an upright handle from the right; then turned, mirrored and set down. */
  const put = (x: number, y: number, z: number): [number, number, number] => [
    at.x + s * (x * cos - y * sin),
    at.y + x * sin + y * cos,
    at.z + z,
  ];
  const k = (x: number, y: number, z: number, r: number): Knot => [...put(x, y, z), r];
  // Out from the middle to the side of the thing held; a jar's far side is out of the fingers' reach.
  const g = girth;
  const deep = row.deep;
  const round = (deg: number, y: number, r: number, off = 1): Knot => {
    const a = (deg * Math.PI) / 180;
    return k(Math.cos(a) * (g + r * off), y, -Math.sin(a) * (g + r * off) * deep, r);
  };
  const reach = Math.min(HAND.mostTurn, (HAND.reach / (g + HAND.finger)) * (180 / Math.PI));
  const fingers = Array.from({ length: 4 }, (_, i) => {
    const y = HAND.spread * (1.5 - i);
    const r = HAND.finger * (HAND.thick[i] ?? 1);
    const end = reach * (HAND.long[i] ?? 1);
    // The knuckle stands proud, each joint is a little fatter than the bone between, the tip is a soft pad.
    return sweep(
      [
        round(-14, y * 0.92, r * 1.12, 1.15),
        round(end * 0.14, y, r * 1.16, 1.35),
        round(end * 0.36, y * 1.02, r * 0.97),
        round(end * 0.55, y * 1.03, r * 1.1),
        round(end * 0.76, y * 1.02, r * 0.95),
        round(end, y, r * 0.86, 0.9),
      ],
      { colour: PAINT.glove, look: 'finger', sides: HAND.sides, rings: 5 },
    );
  });
  // The back of the hand lies along the outside of the grip, from the wrist to the knuckles.
  const side = g + 0.055;
  const w = row.wrist;
  const wrist = v(...put(side + w.x, w.y, w.z));
  const palm = sweep(
    [
      [wrist.x, wrist.y, wrist.z, 0.066],
      k(side + w.x * 0.62, w.y * 0.6, w.z * 0.75, 0.083),
      k(side + 0.02, w.y * 0.1, 0.03, 0.104),
      k(side - 0.012, HAND.spread * 0.7, -0.015, 0.088),
    ],
    {
      colour: PAINT.glove,
      look: 'glove',
      sides: 9,
      rings: 4,
      flat: 0.74,
      flatAlong: v(s * cos, sin, 0.55),
    },
  );
  // The thumb: a fat root by the wrist, a joint, and a pad laid on the front.
  const f = g * deep + 0.045;
  const t = row.thumb;
  const inward = (share: number): number => side + (g * row.across - side) * share;
  const thumb = sweep(
    [
      k(side + 0.005, w.y * 0.45, 0.06, 0.058),
      k(inward(0.35), w.y * 0.1 + 0.005, f * 0.8 + 0.018, 0.058),
      k(inward(0.65), t * 0.45, f + 0.004, 0.045),
      k(inward(0.87), t * 0.8, f + 0.012, 0.05),
      k(inward(1), t, f, 0.04),
    ],
    { colour: PAINT.glove, look: 'finger', sides: 7, rings: 6, round: 2 },
  );
  const elbow = v(at.x + s * (side + row.elbow.x), at.y + row.elbow.y, at.z + row.elbow.z);
  return [palm, thumb, ...fingers, ...arm(wrist, elbow)];
}

/** Out of the glove: a rolled cuff, the gold bangle, and a sleeve with a gathered end. */
function arm(wrist: ReturnType<typeof v>, elbow: ReturnType<typeof v>): BufferGeometry[] {
  const along = elbow.clone().sub(wrist).normalize();
  const out = (d: number) => wrist.clone().addScaledVector(along, d);
  const at = (d: number, r: number): Knot => {
    const p = out(d);
    return [p.x, p.y, p.z, r];
  };
  const far = elbow.distanceTo(wrist);
  return [
    // The glove's own cuff flares over the wrist.
    sweep([at(-0.02, 0.064), at(0.035, 0.07), at(0.075, 0.084)], {
      colour: PAINT.glove,
      look: 'glove',
      sides: 9,
      rings: 2,
    }),
    ring(out(0.052), along, {
      r: 0.081,
      thick: 0.0135,
      colour: PAINT.gloveBand,
      look: 'bangle',
      around: 12,
      sides: 4,
    }),
    ring(out(0.1), along, {
      r: 0.088,
      thick: 0.034,
      colour: PAINT.fur,
      look: 'fur',
      tufts: HAND.tufts,
      around: HAND.tufts * 2,
      sides: 4,
    }),
    sweep([at(0.12, 0.09), at(0.2, 0.118), at(0.36, 0.112), at(far, 0.13)], {
      colour: PAINT.sleeve,
      look: 'sleeve',
      sides: 10,
      rings: 3,
    }),
  ];
}

/** Both hands as `hold` has them, as parts to merge. */
export function handParts(hold: Hold): BufferGeometry[] {
  const row = HOLDS[hold.style];
  return [...hand(1, hold.right, hold.girth, row), ...hand(-1, hold.left, hold.girth, row)];
}
