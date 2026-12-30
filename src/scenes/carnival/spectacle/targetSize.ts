/** A target's size on the wall, px: its table size for the view, made bigger in the lively Garden. */

import { view } from '../../../utils/view';
import { PORTRAIT_SIZE_SCALE } from '../carnival.data';
import type { TargetDef } from '../targets.data';
import { memberOf } from '../worlds/gangSets';
import { minionSize } from '../minions/minionRules';
import { spectacleSize } from './spectacleRules';

export function targetSize(def: TargetDef): number {
  const raw = def.size * (view.portrait ? PORTRAIT_SIZE_SCALE : 1);
  const now = spectacleSize(raw, view.portrait, def);
  const m = memberOf(def.id);
  if (!m || def.boss || def.kind === 'singer' || m.role === 'miniboss' || m.role === 'bruiser')
    return now;
  return minionSize(raw, now, view.portrait);
}
