/** The launcher's solids: a turned wooden Y with its band ends wrapped on, Granny's two gloves, and the leather pouch. Each is one merged shape with its colours in its points, so each is one draw. */

import { LatheGeometry, Vector2, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

import { BAND, PAINT } from '../r3d.data';
import { handParts, type Hold } from './handGeo';
import { TIP } from './launcherPose';
import { ball, ring, sweep, v, type Knot } from './sweep';

function merged(parts: BufferGeometry[]): BufferGeometry {
  const g = mergeGeometries(parts);
  parts.forEach((p) => p.dispose());
  return g;
}

/** The sling itself: one bent, tapering branch for the fork, a handle that swells into it, and the band's ends wrapped round the necks. */
export function launcherGeometry(): BufferGeometry {
  const { x, y } = TIP;
  const arm = (s: number): Knot[] => [
    [s * (x + 0.012), y + 0.075, -0.006, 0.05],
    [s * x, y, 0, 0.044],
    [s * (x - 0.004), y - 0.11, 0, 0.055],
    [s * (x - 0.045), y - 0.24, 0, 0.064],
    [s * 0.15, y - 0.36, 0, 0.076],
  ];
  const bow: Knot[] = [...arm(-1), [0, y - 0.425, 0, 0.086], ...arm(1).reverse()];
  const wood = PAINT.wood;
  const neck = (s: number): BufferGeometry[] => [
    ring(v(s * x, y - 0.007, 0), v(s * 0.05, 1, 0), {
      r: 0.041,
      thick: 0.031,
      colour: PAINT.band,
      look: 'rubber',
      sides: 6,
    }),
    // The sawn end, paler than the bark.
    ball(v(s * (x + 0.014), y + 0.108, -0.008), v(0.043, 0.024, 0.043), PAINT.woodEnd, s * -0.1),
  ];
  return merged([
    sweep(bow, { colour: wood, look: 'wood', sides: 12, rings: 30 }),
    sweep(
      [
        [0, y - 0.43, 0, 0.074],
        [0, y - 0.53, 0, 0.074],
        [0, y - 0.72, 0, 0.066],
        [0, y - 0.96, 0, 0.07],
        [0, 0, 0, 0.084],
      ],
      { colour: wood, look: 'wood', sides: 11, rings: 5, round: 2 },
    ),
    ...neck(-1),
    ...neck(1),
  ]);
}

/** The wooden sling's own hold: one fist above the other on its handle. */
export const SLING_HOLD: Hold = {
  style: 'stack',
  left: { x: 0, y: 0.115, z: 0 },
  right: { x: 0, y: 0.43, z: 0 },
  girth: 0.07,
};

export function handsGeometry(hold: Hold = SLING_HOLD): BufferGeometry {
  return merged(handParts(hold));
}

/** The pouch: a leather cup with a rolled lip, open along +y, that the balloon sits in. */
export function cupGeometry(): BufferGeometry {
  // Down the outside from the lip to the bottom, and back up a little of the inside, so its lip has a real thickness.
  const wall = (r: number, from: number, to: number): Vector2[] =>
    Array.from({ length: 5 }, (_, i) => {
      const a = from + ((to - from) * i) / 4;
      return new Vector2(Math.max(0, Math.cos(a) * r), Math.sin(a) * r);
    });
  const low = -Math.PI / 2;
  const lip = BAND.lip;
  const g = new LatheGeometry(
    [
      ...wall(1, low, lip),
      new Vector2(Math.cos(lip) * 0.96, Math.sin(lip) + 0.07),
      ...wall(0.88, lip, low).slice(0, 3),
    ],
    14,
  );
  g.deleteAttribute('uv');
  return g;
}
