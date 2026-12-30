/** Who a still is of, and how a picture is cut close round it (pure, unit-tested). */

import { SPRITE_KEYS } from '../../../assets/keys';
import type { VisitorId } from '../../../entities/visitor/visitor.types';
import { regularFlungKey, regularKey } from '../../../scenes/carnival/regulars';
import { setOf } from '../../../scenes/carnival/worlds/gangSets';
import { RIG_OF_GANG } from '../../rigged/rigArt.data';
import { RIGGED_KINDS, type RigId } from '../../rigged/rigged.data';
import type { CreatureId } from '../cast.data';
import type { Body } from '../pictures';
import { STILL } from './portraits.data';

/** The model a still is taken of: a skeleton's, or a plain one's. */
export type Who = `rig:${RigId}` | `model:${CreatureId}`;

/** Whose model a creature wears: its skeleton's first, as the stage does. */
export function whoOf(rig: RigId | null, body: Pick<Body, 'id'> | null): Who | null {
  if (rig) return `rig:${rig}`;
  return body ? `model:${body.id}` : null;
}

/** Which skeleton each painted picture stands for in `place`: its gang's pictures, and the crows'. */
export function rigsByPicture(place: string, gang: boolean): ReadonlyMap<string, RigId> {
  const out = new Map<string, RigId>();
  for (const [id, spec] of Object.entries(RIGGED_KINDS)) out.set(regularKey(id), spec.rig);
  if (!gang) return out;
  for (const m of setOf(place)?.members ?? []) {
    const spec = RIG_OF_GANG[m.id];
    if (!spec) continue;
    const { type, id } = m.art;
    if (type === 'visitor') out.set(SPRITE_KEYS.visitor(id as VisitorId), spec.rig);
    else out.set(regularKey(id), spec.rig).set(regularFlungKey(id), spec.rig);
  }
  return out;
}

export interface Cut {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

/** The smallest box round what is solid in the `cell` px square that starts at `left` in a picture `wide` px wide (four bytes a pixel); null when it is empty. */
export function cutClose(
  px: ArrayLike<number>,
  wide: number,
  left: number,
  cell: number,
  solidAt: number = STILL.solidAt,
): Cut | null {
  let [x0, y0, x1, y1] = [cell, cell, -1, -1];
  for (let y = 0; y < cell; y++)
    for (let x = 0; x < cell; x++) {
      if ((px[(y * wide + left + x) * 4 + 3] ?? 0) < solidAt) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  return x1 < 0 ? null : { x: left + x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
