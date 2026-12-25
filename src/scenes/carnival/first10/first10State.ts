/**
 * FIRST TEN SECONDS' session state, held in the module like `levelState.ts` (nothing is saved): whether it
 * has been used this page session, whether it runs now, and the chain boost and quiet flag the rest of the
 * game reads. With `FIRST10_ON` false every getter gives the plain game's value.
 */

import type { ChainBoost } from './first10Rules';

let _used = false;
let _live = false;
let _quiet = false;
let _boost: ChainBoost = { reachMul: 1, capBonus: 0 };
/** Told of every chain's end while it runs (`ChainSplash`). */
let _chainEnd: ((links: number, x: number, y: number) => void) | null = null;

export function first10Used(): boolean {
  return _used;
}

/** It begins: used for the session, live until `first10Stop`. */
export function first10Begin(onChain: (links: number, x: number, y: number) => void): void {
  _used = true;
  _live = true;
  _quiet = true;
  _chainEnd = onChain;
}

export function first10Stop(): void {
  _live = false;
  _quiet = false;
  _boost = { reachMul: 1, capBonus: 0 };
  _chainEnd = null;
}

export function first10Live(): boolean {
  return _live;
}

export function setFirst10Frame(boost: ChainBoost, quiet: boolean): void {
  _boost = boost;
  _quiet = quiet;
}

/** The chain's reach scale (1 when not running). */
export function first10ReachMul(): number {
  return _live ? _boost.reachMul : 1;
}

/** Extra links a chain may make (0 when not running). */
export function first10CapBonus(): number {
  return _live ? _boost.capBonus : 0;
}

/** True while the opening is protected: no rush bombs, no hand-over, no stickers. */
export function first10Quiet(): boolean {
  return _live && _quiet;
}

/** A chain ended (called by `ChainSplash`). */
export function first10ChainEnd(links: number, x: number, y: number): void {
  _chainEnd?.(links, x, y);
}

/** Forgets the session (tests). */
export function resetFirst10(): void {
  first10Stop();
  _used = false;
}
