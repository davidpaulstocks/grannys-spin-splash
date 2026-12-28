/** The two sides of the rubber band as one bending tube each: fat at its ends, necked in the middle, and thinner the further it is drawn. One shape for its colour and its outline, rewritten each frame. */

import {
  BufferGeometry,
  DynamicDrawUsage,
  Float32BufferAttribute,
  Group,
  Mesh,
  Vector3,
  type Material,
} from 'three';

import type { P3 } from '../project';
import { BAND } from '../r3d.data';
import { LOOKS } from '../paint/paint.data';
import { tubeIndex } from './sweep';

const SIDES = 8;
const LOOPS = BAND.segments + 1;
const PER_SIDE = SIDES * LOOPS;

export class BandTube extends Group {
  private readonly _g = new BufferGeometry();
  private readonly _pos = new Float32BufferAttribute(new Float32Array(PER_SIDE * 6), 3);
  private readonly _nor = new Float32BufferAttribute(new Float32Array(PER_SIDE * 6), 3);
  private readonly _dir = new Vector3();
  private readonly _a = new Vector3();
  private readonly _b = new Vector3();

  constructor(look: Material, ink: Material) {
    super();
    this._pos.setUsage(DynamicDrawUsage);
    this._nor.setUsage(DynamicDrawUsage);
    this._g.setAttribute('position', this._pos);
    this._g.setAttribute('normal', this._nor);
    this._g.setAttribute('aStroke', strokes());
    this._g.setIndex([...tubeIndex(SIDES, LOOPS), ...tubeIndex(SIDES, LOOPS, undefined, PER_SIDE)]);
    this.add(new Mesh(this._g, look), new Mesh(this._g, ink));
  }

  /** Lays one side (0 or 1) along `points`, `radius` thick at its ends. */
  lay(side: number, points: readonly P3[], radius: number): void {
    this._a.set(0.2, 0.3, 1);
    for (let k = 0; k < LOOPS; k++) {
      const p = points[k] as P3;
      const from = points[Math.max(0, k - 1)] as P3;
      const to = points[Math.min(LOOPS - 1, k + 1)] as P3;
      this._dir.set(to.x - from.x, to.y - from.y, to.z - from.z).normalize();
      this._a.addScaledVector(this._dir, -this._a.dot(this._dir)).normalize();
      this._b.crossVectors(this._dir, this._a);
      const r = radius * (1 - BAND.neck * Math.sin((k / (LOOPS - 1)) * Math.PI));
      for (let i = 0; i < SIDES; i++) {
        const t = (i / SIDES) * Math.PI * 2;
        const c = Math.cos(t);
        const s = Math.sin(t);
        const nx = this._a.x * c + this._b.x * s;
        const ny = this._a.y * c + this._b.y * s;
        const nz = this._a.z * c + this._b.z * s;
        const at = side * PER_SIDE + k * SIDES + i;
        this._pos.setXYZ(at, p.x + nx * r, p.y + ny * r, p.z + nz * r);
        this._nor.setXYZ(at, nx, ny, nz);
      }
    }
    this._pos.needsUpdate = true;
    this._nor.needsUpdate = true;
  }
}

/** Each point's way round and place along, for the paint: they never change. */
function strokes(): Float32BufferAttribute {
  const out: number[] = [];
  for (let i = 0; i < PER_SIDE * 2; i++) {
    const a = ((i % SIDES) / SIDES) * Math.PI * 2;
    const loop = Math.floor((i % PER_SIDE) / SIDES);
    out.push(Math.cos(a), Math.sin(a), loop / (LOOPS - 1), LOOKS.rubber);
  }
  return new Float32BufferAttribute(out, 4);
}
