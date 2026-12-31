/** The duel's shield as the blaster meets it (`shieldDeflect`); null while no duel is fought. */

import type { BombLook } from './ShieldRicochet';
import type { Plate } from './shieldRules';

export interface LiveShield {
  /** Where it stops a throw now, or null: it is down, broken, off or held aside. */
  plate(): Plate | null;
  /** A throw met it at (x, y) and goes off along `out`. */
  deflect(
    x: number,
    y: number,
    out: { dx: number; dy: number; flyS: number },
    look: BombLook,
  ): void;
}

export const shieldLive: { now: LiveShield | null } = { now: null };
