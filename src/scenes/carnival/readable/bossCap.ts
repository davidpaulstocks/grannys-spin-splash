/** The boss fight's cap on small things, read off the wall (the rule itself is `smallAllowed`). */

import type { CarnivalTarget } from '../CarnivalTarget';
import type { TargetDef } from '../targets.data';
import { isSmall, smallAllowed } from './readableRules';

/** True when `def` may join `list` now: a boss, a singer or a giant always may; a small thing only up to the cap while a boss is out. */
export function roomForSmall(list: readonly CarnivalTarget[], def: TargetDef): boolean {
  if (def.boss || !isSmall(def.kind)) return true;
  const bossOut = list.some((t) => t.isBoss);
  if (!bossOut) return true;
  return smallAllowed(list.filter((t) => !t.isBoss && isSmall(t.def.kind)).length, true);
}
