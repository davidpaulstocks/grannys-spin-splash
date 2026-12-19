/**
 * Where the Concert's coins fly while the next musician is being saved for: into the ghost seat's
 * arc, so every hit visibly fills it. The buy bar sets it; the kit's coin point reads it (null means
 * the coin counter, as ever).
 */

interface Point {
  readonly x: number;
  readonly y: number;
}

let target: (() => Point) | null = null;

/** Sets where coins fly (a function of the moment), or null for the coin counter. */
export function setCoinTarget(to: (() => Point) | null): void {
  target = to;
}

/** Where coins fly now, or null for the coin counter. */
export function coinTargetPoint(): Point | null {
  return target ? target() : null;
}
