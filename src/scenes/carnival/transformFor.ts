/** Builds a target's transform layer: singers and tough characters get one, one-hit ones do not. */

import type Phaser from 'phaser';

import { leaderKey, leaderSketchKey } from './carnivalLoad';
import { TargetTransform } from './TargetTransform';
import { GANG_IDS } from './gang/gangDefs';
import type { TargetDef } from './targets.data';

/** The painted per-state pictures: a def's own `states`, else a bandleader's sketch then colour; none for other art. */
function statesFor(def: TargetDef): readonly string[] | undefined {
  if (def.states) return def.states;
  if (def.art.type !== 'leader') return undefined;
  return [leaderSketchKey(def.art.id), leaderKey(def.art.id), leaderKey(def.art.id)];
}

/** The transform for `def` (null for a one-hit, non-singing target). */
export function makeTransform(
  scene: Phaser.Scene,
  def: TargetDef,
  key: string,
  maxHp: number,
): TargetTransform | null {
  const singer = def.kind === 'singer';
  if (!singer && maxHp < 2) return null;
  return new TargetTransform(scene, key, statesFor(def), maxHp, singer, GANG_IDS.includes(def.id));
}
