/** Which creatures may use the Garden's cover: small, plain, on their own, carrying nothing away. */

import type { CarnivalTarget } from '../CarnivalTarget';
import { isFrozen } from '../launchers/payloads/creatureHold';

/** A tougher one keeps to the open (and a big flock of ducks keeps its ranks). */
const MAX_HP = 1;
const KINDS: readonly string[] = ['plain', 'baddie', 'treat'];

export function hideable(t: CarnivalTarget): boolean {
  return (
    t.alive &&
    t.state === 'live' &&
    !t.isBoss &&
    !t.tf &&
    !t.host &&
    !t.loot &&
    t.maxHp <= MAX_HP &&
    t.shield === 0 &&
    t.m.show === undefined &&
    KINDS.includes(t.def.kind) &&
    !isFrozen(t)
  );
}
