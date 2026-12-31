/** The boat herself above the deck, farthest first: her foredeck, the gunwale all round, the screen and the dash with the wheel, two seats, the grab rails, the flag. */

import type { Stage } from '../../diorama/dioramaRules';
import { hullAt, pick, tallAt } from './boatKit';
import { shapeOf, type Cards, type Four } from './Cards';
import { BOAT, FITTINGS, FLAG, WHEEL, type OnBoard } from './speedboat.data';

type Draw = (c: Cards, t: number, jolt: number) => void;

/** The white foredeck with its pink stripe, laid down in strips that follow the bow. */
function foredeck(s: Stage): Draw {
  const n = BOAT.foreParts;
  const from = -1.58;
  const z = (i: number): number => BOAT.bow + 0.01 + (from - BOAT.bow) * (i / n) ** 1.6;
  const y = s.floorY + 2;
  return (c) => {
    for (let i = 0; i < n; i++) {
      const [a, b] = [z(i), z(i + 1)];
      const strip = (k0: number, k1: number, rgb: readonly number[]): void => {
        const [p, q] = [hullAt(s, a), hullAt(s, b)];
        c.put('blank', [[p * k0, y, a * s.d], [p * k1, y, a * s.d], [q * k1, y, b * s.d], [q * k0, y, b * s.d]], { rgb });
      };
      strip(-1, 1, BOAT.fore[i % 2] ?? BOAT.fore[0]);
      strip(-0.62, -0.46, BOAT.stripe);
      strip(0.46, 0.62, BOAT.stripe);
    }
  };
}

/** Her edge: a white lip with a pink line and a black rubber strake, standing all round. */
function gunwale(s: Stage): Draw {
  const n = BOAT.parts;
  const z = (k: number): number => BOAT.bow + 0.004 + (BOAT.near - BOAT.bow) * k ** 1.7;
  const pieces: Four[] = [];
  for (let i = 0; i < n; i++)
    for (const side of [-1, 1]) {
      const [a, b] = [z(i / n), z((i + 1) / n)];
      const up = (zz: number): number => s.floorY + tallAt(s, pick(s, BOAT.lip), Math.min(zz, 0));
      const [x0, x1] = [side * hullAt(s, a), side * hullAt(s, b)];
      pieces.push([[x0, up(a), a * s.d], [x1, up(b), b * s.d], [x1, s.floorY, b * s.d], [x0, s.floorY, a * s.d]]);
    }
  return (c) => pieces.forEach((q) => c.put('gunwale', q));
}

function rails(s: Stage): Draw {
  const { from, to } = BOAT.rail;
  const h = tallAt(s, pick(s, BOAT.rail.h), from);
  const y = s.floorY + tallAt(s, pick(s, BOAT.lip), from) * 0.5;
  return (c) => {
    for (const side of [-1, 1]) {
      const x = side * hullAt(s, from) * 0.985;
      // In three lengths, so the picture is not pulled out of shape by the depth.
      for (let i = 0; i < 3; i++) {
        const [a, b] = [to + ((from - to) * i) / 3, to + ((from - to) * (i + 1)) / 3];
        c.put('rail', [[x, y + h, a * s.d], [x, y + h, b * s.d], [x, y, b * s.d], [x, y, a * s.d]], { cut: [i / 3, (i + 1) / 3] });
      }
    }
  };
}

function fitting(s: Stage, p: OnBoard): Draw {
  const x = p.on * hullAt(s, p.z);
  const y = s.floorY + (p.up ? tallAt(s, pick(s, p.up), p.z) : 0);
  const h = tallAt(s, pick(s, p.h), p.z);
  if (p.prop === 'wheel') {
    // She is being steered: the wheel turns about its own middle.
    const r = h / 2;
    return (c, t, jolt) => {
      const a = WHEEL.turn * Math.sin(t * WHEEL.hz * Math.PI * 2) + 0.12 * Math.sin(t * 2.3) + jolt * 0.5 * Math.sin(t * 22);
      const [co, si] = [Math.cos(a), Math.sin(a)];
      const q = (i: number, j: number): readonly [number, number, number] => [x + (i * co - j * si) * r, y + r + (i * si + j * co) * r, p.z * s.d];
      c.put('wheel', [q(-1, 1), q(1, 1), q(1, -1), q(-1, -1)]);
    };
  }
  const buzz = p.prop === 'lever' || p.prop === 'skis' ? 0.02 : 0;
  // A full-width piece is as wide as she is there, whatever the view's shape.
  const wide = p.prop === 'screen' || p.prop === 'dash' ? hullAt(s, p.z) * (p.prop === 'screen' ? 0.96 : 0.9) : (h * shapeOf(p.prop)) / 2;
  return (c, t, jolt) => {
    const lift = h * 0.05 * jolt * Math.abs(Math.sin(t * 20));
    const lean = buzz * h * Math.sin(t * 13);
    const z = p.z * s.d;
    c.put(p.prop, [[x - wide + lean, y + h + lift, z], [x + wide + lean, y + h + lift, z], [x + wide, y + lift, z], [x - wide, y + lift, z]], { flip: p.flip ?? false });
  };
}

function flag(s: Stage): Draw {
  const h = tallAt(s, pick(s, FLAG.h), FLAG.z);
  const x = FLAG.on * hullAt(s, FLAG.z);
  const z = FLAG.z * s.d;
  const high = h * FLAG.cloth;
  const long = high * shapeOf('flag');
  return (c, t) => {
    c.stand('pole', x, s.floorY, z, h);
    // It streams aft and to the side in the wind of her going.
    const at = (k: number): readonly [number, number] => [
      x + long * k,
      s.floorY + h * 0.95 + FLAG.wave * high * k * Math.sin(k * 7 - t * 9) * 1.4 - high * 0.12 * k,
    ];
    for (let i = 0; i < FLAG.parts; i++) {
      const [k0, k1] = [i / FLAG.parts, (i + 1) / FLAG.parts];
      const [x0, y0] = at(k0);
      const [x1, y1] = at(k1);
      const lit = 0.92 + 0.12 * Math.cos(k0 * 7 - t * 9);
      c.put('flag', [[x0, y0, z], [x1, y1, z], [x1, y1 - high, z], [x0, y0 - high, z]], { cut: [k0, k1], rgb: [lit, lit, lit] });
    }
  };
}

/** Everything of hers that is redrawn each frame, in order. */
export function boatItems(s: Stage, low: boolean): Draw[] {
  return [
    foredeck(s),
    gunwale(s),
    ...FITTINGS.filter((p) => !low || !p.extra).map((p) => fitting(s, p)),
    rails(s),
    flag(s),
  ];
}

/** The most cards she ever puts down. */
export const BOAT_CARDS = BOAT.foreParts * 3 + BOAT.parts * 2 + FITTINGS.length + 6 + FLAG.parts + 1;
