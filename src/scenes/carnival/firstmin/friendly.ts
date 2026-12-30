/** The first-ever wave's first creatures, made easy for a finger: big, slow, standing in the middle (read by `TargetField.spawn`). */

import type { CarnivalTarget } from '../CarnivalTarget';
import type { SpawnOptions } from '../TargetField';
import type { TargetDef } from '../targets.data';
import { FIRSTMIN } from './firstmin.data';
import { friendlySpot, steady, type Lanes } from './firstminRules';
import { nextFriendly, noteFriendly } from './firstminState';

/** The kinds a first-ever player may meet first: the cast and its treats, never a thief, a blocker or a giant. */
const friendlyKind = (k: string): boolean => k === 'plain' || k === 'treat' || k === 'baddie';

export interface Friendly {
  readonly opt: SpawnOptions;
  readonly sizeMul: number;
}

/** The options this spawn should use instead of `opt` (a placed, slow creature), or null when it is spawned as asked. */
export function friendlyFor(
  def: TargetDef,
  lanes: Lanes,
  opt: SpawnOptions,
  rnd: number,
): Friendly | null {
  if (opt.at || def.boss || !friendlyKind(def.kind) || !steady(def.behaviour)) return null;
  const n = nextFriendly();
  if (n < 0) return null;
  noteFriendly();
  const f = FIRSTMIN.friendly;
  return {
    opt: { ...opt, at: friendlySpot(lanes, n, rnd), speedScale: opt.speedScale * f.speedMul },
    sizeMul: f.sizeMul,
  };
}

/** Makes a creature `mul` times as big (its hit circle follows its size). */
export function enlarge(t: CarnivalTarget, mul: number): void {
  t.size *= mul;
  t.baseScale *= mul;
  t.image.setScale(t.baseScale);
  t.place();
}
