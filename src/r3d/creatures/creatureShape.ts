/** A creature's model as the batch draws it: every vertex knows the point its part swings about, how far, and which face it belongs to. */

import { BufferAttribute, type BufferGeometry } from 'three';

import type { ModelShape } from '../models/readModel';
import type { CreatureKind, Limb } from './creatures.data';

export interface CreatureShape {
  readonly body: BufferGeometry;
  readonly ink: BufferGeometry;
}

const AXIS = { x: 0, y: 1, z: 2 } as const;
/** `aFace`: always there, only while happy, only once splashed. */
const faceOf = (part: string): number =>
  part.startsWith('ok_') ? 1 : part.startsWith('hit_') ? 2 : 0;

export function asCreature(kind: CreatureKind, shape: ModelShape): CreatureShape {
  const n = shape.body.getAttribute('position').count;
  const pivot = new Float32Array(n * 3);
  const limb = new Float32Array(n * 3);
  const limbs: Readonly<Record<string, Limb>> = kind.limbs;
  for (const p of shape.pieces) {
    const at = shape.points.get(`limb_${p.name}`);
    const l = limbs[p.name];
    for (let i = p.first; i < p.first + p.count; i++) {
      limb[i * 3 + 2] = faceOf(p.name);
      if (!at || !l) continue;
      pivot.set([at.x, at.y, at.z], i * 3);
      limb[i * 3] = AXIS[l.axis];
      limb[i * 3 + 1] = l.swing;
    }
  }
  for (const g of [shape.body, shape.ink]) {
    g.setAttribute('aPivot', new BufferAttribute(pivot, 3));
    g.setAttribute('aLimb', new BufferAttribute(limb, 3));
  }
  return { body: shape.body, ink: shape.ink };
}
