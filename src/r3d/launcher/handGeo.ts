/** Granny's two gloves on the handle, one fist above the other: each hand's four jointed fingers go round behind the handle and their tips come back into sight on its far side, with the thumb laid over them. */

import { type BufferGeometry } from 'three';

import { HAND, PAINT } from '../r3d.data';
import { ring, sweep, v, type Knot } from './sweep';

/** One fist round the handle at height `c`, its arm coming in from side `s` (-1 left, 1 right). */
function fist(s: number, c: number): BufferGeometry[] {
  const k = (x: number, y: number, z: number, r: number): Knot => [s * x, c + y, z, r];
  const f = HAND.finger;
  const fingers = Array.from({ length: 4 }, (_, i) => {
    const y = HAND.spread * (1.5 - i);
    const r = f * (HAND.thick[i] ?? 1);
    const tip = HAND.tips[i] ?? 0;
    // The knuckle, the first joint behind the handle, the second at its far side, and the tip in front.
    return sweep(
      [
        k(0.15, y, -0.03, r * 1.05),
        k(0.07, y + 0.004, -0.125, r),
        k(-0.06, y + 0.004, -0.12, r * 1.1),
        k(-0.125, y, -0.02, r * 1.02),
        k(-0.095, y - 0.004, 0.075, r * 1.1),
        k(tip, y - 0.01, 0.108, r * 0.88),
      ],
      { colour: PAINT.glove, look: 'finger', sides: HAND.sides, rings: 5 },
    );
  });
  const wrist = v(s * 0.275, c - 0.165, 0.085);
  const elbow = v(s * 0.66, c - 0.74, 0.17);
  const along = elbow.clone().sub(wrist).normalize();
  const out = (d: number) => wrist.clone().addScaledVector(along, d);
  const trim = out(0.05);
  const sleeve = out(0.08);
  return [
    // The back of the hand, from the wrist to the knuckles.
    sweep(
      [
        k(0.28, -0.17, 0.085, 0.068),
        k(0.225, -0.085, 0.075, 0.085),
        k(0.165, 0.005, 0.045, 0.112),
        k(0.135, 0.09, 0.01, 0.09),
      ],
      {
        colour: PAINT.glove,
        look: 'glove',
        sides: 9,
        rings: 4,
        flat: 0.8,
        flatAlong: v(s * 0.35, 0, 1),
      },
    ),
    // The thumb, from its fat root over the fingertips.
    sweep(
      [
        k(0.19, -0.075, 0.115, 0.06),
        k(0.125, 0.015, 0.15, 0.058),
        k(0.05, 0.075, 0.172, 0.044),
        k(-0.03, 0.105, 0.17, 0.05),
        k(-0.08, 0.115, 0.15, 0.04),
      ],
      { colour: PAINT.glove, look: 'finger', sides: 8, rings: 6, round: 2 },
    ),
    ...fingers,
    ring(out(0.005), along, {
      r: 0.07,
      thick: 0.02,
      colour: PAINT.gloveBand,
      look: 'bangle',
      around: 10,
    }),
    ring(trim, along, {
      r: 0.092,
      thick: 0.036,
      colour: PAINT.fur,
      look: 'fur',
      tufts: HAND.tufts,
      around: HAND.tufts * 2,
      sides: 5,
    }),
    sweep(
      [
        [sleeve.x, sleeve.y, sleeve.z, 0.095],
        [(sleeve.x + elbow.x) / 2, (sleeve.y + elbow.y) / 2, (sleeve.z + elbow.z) / 2, 0.112],
        [elbow.x, elbow.y, elbow.z, 0.122],
      ],
      { colour: PAINT.sleeve, look: 'sleeve', sides: 11, rings: 1 },
    ),
  ];
}

/** Both hands, as parts to merge: the right one above. */
export const handParts = (): BufferGeometry[] => [...fist(1, HAND.upper), ...fist(-1, HAND.lower)];
