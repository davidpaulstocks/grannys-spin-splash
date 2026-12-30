/** Which way a creature leaves (pure, unit-tested). */

import { classOf } from '../../grounded/groundedRules';
import type { TargetDef } from '../../targets.data';
import { EXIT_CLASS_OF, HEAVY, type ExitClass } from './reactions.data';

export function exitClassOf(
  def: Pick<TargetDef, 'id' | 'kind' | 'behaviour' | 'size' | 'hp'>,
): ExitClass {
  if (def.kind === 'treat') return 'treat';
  const own = EXIT_CLASS_OF[def.id];
  if (own) return own;
  if (def.size >= HEAVY.size || def.hp >= HEAVY.hp) return 'heavy';
  return classOf(def.id, def.behaviour) === 'fly' ? 'flier' : 'ground';
}
