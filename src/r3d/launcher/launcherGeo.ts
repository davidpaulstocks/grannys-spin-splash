/** The launcher and Granny's two gloved hands, built from simple solids: a Y-shaped sling, gold-tipped, held low in two hands. Each is one merged shape with its colours in its points, so each is one draw. */

import {
  CapsuleGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  Float32BufferAttribute,
  Matrix4,
  Quaternion,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type BufferGeometry,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

import { COLOUR, shade } from '../../utils/colour';
import { TIP } from './launcherPose';

const UP = new Vector3(0, 1, 0);
const v = (x: number, y: number, z: number): Vector3 => new Vector3(x, y, z);

/** `g` in one colour, moved by `m`, with only what a merged shape needs. */
function part(g: BufferGeometry, colour: number, m?: Matrix4): BufferGeometry {
  if (m) g.applyMatrix4(m);
  g.deleteAttribute('uv');
  const c = new Color(colour);
  const n = g.getAttribute('position').count;
  const px = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) px.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new Float32BufferAttribute(px, 3));
  return g;
}

/** A round-ended rod from `a` to `b`. */
function rod(a: Vector3, b: Vector3, r: number, colour: number, sides = 9): BufferGeometry {
  const d = b.clone().sub(a);
  const m = new Matrix4().compose(
    a.clone().add(b).multiplyScalar(0.5),
    new Quaternion().setFromUnitVectors(UP, d.clone().normalize()),
    v(1, 1, 1),
  );
  return part(new CapsuleGeometry(r, d.length(), 2, sides), colour, m);
}

/** A squashed ball at `at`, `r` across each way, turned by `rz`. */
function ball(at: Vector3, r: Vector3, colour: number, rz = 0): BufferGeometry {
  const m = new Matrix4().compose(at, new Quaternion().setFromAxisAngle(v(0, 0, 1), rz), r);
  return part(new SphereGeometry(1, 12, 8), colour, m);
}

/** A ring round the line through `at` along `dir`. */
function ring(at: Vector3, dir: Vector3, r: number, thick: number, colour: number): BufferGeometry {
  const q = new Quaternion().setFromUnitVectors(v(0, 0, 1), dir.clone().normalize());
  return part(new TorusGeometry(r, thick, 5, 14), colour, new Matrix4().compose(at, q, v(1, 1, 1)));
}

function merged(parts: BufferGeometry[]): BufferGeometry {
  const g = mergeGeometries(parts);
  parts.forEach((p) => p.dispose());
  return g;
}

/** The sling itself: one bent tube for the fork, a handle, and gold where the band is tied. */
export function launcherGeometry(): BufferGeometry {
  const { x, y } = TIP;
  const arm = (s: number): Vector3[] => [
    v(s * x, y, 0),
    v(s * (x + 0.045), y - 0.13, 0),
    v(s * (x - 0.02), y - 0.28, 0),
    v(s * 0.15, y - 0.39, 0),
  ];
  const bow = new CatmullRomCurve3([...arm(-1), v(0, y - 0.43, 0), ...arm(1).reverse()]);
  // A deeper blue than the water, so the balloon stands out from it.
  const body = shade(COLOUR.waterBlue, 0.72);
  const tips = [-1, 1].flatMap((s) => [
    ball(v(s * x, y + 0.02, 0), v(0.07, 0.07, 0.07), COLOUR.sunnyGold),
    ring(v(s * (x + 0.02), y - 0.06, 0), v(s * 0.2, -1, 0), 0.055, 0.02, COLOUR.sunnyGold),
  ]);
  return merged([
    part(new TubeGeometry(bow, 26, 0.058, 9), body),
    rod(v(0, y - 0.44, 0), v(0, 0.16, 0), 0.075, body, 12),
    ball(v(0, 0.1, 0), v(0.092, 0.08, 0.092), COLOUR.sunnyGold),
    ...tips,
  ]);
}

/** One gloved hand on the handle; `s` -1 is the left. Her fingers go round behind it; the left thumb lies up its side, the right one crosses over it. */
function hand(s: number): BufferGeometry[] {
  const glove = COLOUR.sunnyGold;
  const low = s > 0 ? -0.05 : 0.02;
  const at = (x: number, y: number, z: number): Vector3 => v(s * x, y + low, z);
  const fingers = [0, 1, 2, 3].map((i) =>
    rod(at(0.19, 0.5 - i * 0.075, -0.05), at(-0.1, 0.53 - i * 0.075, -0.1), 0.039, glove, 7),
  );
  const wrist = v(s * 0.24, 0.19, 0.05);
  const elbow = v(s * 0.37, -0.1, 0.12);
  const along = elbow.clone().sub(wrist);
  const thumb =
    s < 0
      ? [at(0.15, 0.36, 0.08), at(0.125, 0.5, 0.1), at(0.105, 0.6, 0.085)]
      : [at(0.17, 0.36, 0.08), at(0.06, 0.45, 0.125), at(-0.05, 0.49, 0.12)];
  const [root, knuckle, nail] = thumb as [Vector3, Vector3, Vector3];
  return [
    ball(at(0.17, 0.37, 0.01), v(0.1, 0.165, 0.09), glove, s * 0.3),
    rod(root, knuckle, 0.05, glove, 8),
    rod(knuckle, nail, 0.043, glove, 8),
    ...fingers,
    rod(at(0.18, 0.3, 0.03), wrist, 0.078, glove, 9),
    ring(wrist, along, 0.085, 0.03, shade(COLOUR.sunnyGold, 1.12)),
    rod(wrist.clone().lerp(elbow, 0.3), elbow, 0.115, COLOUR.grannyPink, 11),
    ring(wrist.clone().lerp(elbow, 0.2), along, 0.115, 0.032, COLOUR.cloud),
  ];
}

export function handsGeometry(): BufferGeometry {
  return merged([...hand(-1), ...hand(1)]);
}

/** The pouch: a shallow leather cap, open along +y, so the balloon stands out of it. */
export function cupGeometry(): BufferGeometry {
  const g = new SphereGeometry(1, 14, 4, 0, Math.PI * 2, Math.PI * 0.6, Math.PI * 0.4);
  g.deleteAttribute('uv');
  return g;
}

/** A band piece: a unit rod along +y. */
export function pieceGeometry(): BufferGeometry {
  const g = new CylinderGeometry(1, 1, 2, 7, 1, true);
  g.deleteAttribute('uv');
  return g;
}
