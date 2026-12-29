/** The one charge a page has: the meter feeds it each pulled frame, the sling asks it at release, the bolt setup asks for the throw it armed. */

import { oneBombNow } from '../onebomb/onebombRules';
import { SUPER } from './superbomb.data';
import {
  FRESH_SUPER,
  afterSuper,
  isCharged,
  stepSuper,
  superOn,
  type SuperState,
} from './superRules';

let state: SuperState = FRESH_SUPER;
let armedUntil = 0;
const bolts = new WeakSet<object>();
let flying = 0;
let landedAt = -1e9;

const now = (): number => performance.now();

export const superCharge = {
  get share(): number {
    return state.share;
  },
  get charged(): boolean {
    return isCharged(state);
  },
  /** A frame of the pull: `ready` is at full. Off where the one-bomb Garden is not played, or with the switch off. */
  feed(ready: boolean, dtMs: number): void {
    state = oneBombNow() && superOn() ? stepSuper(state, ready, dtMs, now()) : FRESH_SUPER;
  },
  /** The pull is let go: true when the throw is a super one (the charge is spent and cooling). */
  consume(): boolean {
    if (!isCharged(state)) {
      state = { ...state, share: 0, lostMs: 0 };
      return false;
    }
    state = afterSuper(now());
    armedUntil = now() + SUPER.armMs;
    return true;
  },
  reset(): void {
    state = FRESH_SUPER;
    armedUntil = 0;
    flying = 0;
  },
};

/** Wraps a throw `fn(arg)` so a charged release arms the next bolt (the charge is read now, at release). */
export function armed<T>(
  fn: (arg: T) => void,
  arg: T,
  big: boolean = superCharge.consume(),
): () => void {
  return () => {
    if (big) armedUntil = now() + SUPER.armMs;
    fn(arg);
  };
}

/** Applied to a bolt as it leaves the muzzle (boltSetup): the armed throw's bolt is the super bomb. */
export function superBolt(b: { size: number; splash?: number }, portrait: boolean): void {
  if (now() > armedUntil) return void bolts.delete(b);
  armedUntil = 0;
  bolts.add(b);
  flying++;
  b.size *= SUPER.sizeMul;
  b.splash = SUPER.splashPx[portrait ? 'upright' : 'sideways'];
}

export const isSuperBolt = (b: object): boolean => bolts.has(b);
/** A super bomb has come down. */
export function superLanded(b: object): void {
  if (bolts.delete(b)) {
    flying = Math.max(0, flying - 1);
    landedAt = now();
  }
}
export const superInFlight = (): boolean => flying > 0;
export const sinceSuperLand = (): number => now() - landedAt;
