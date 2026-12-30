/** What the fight tells a villain's body that his pictures do not: he is winding up (the warning picture blinks on and off), or laughing (these two have no picture of it). */

const winding = new WeakMap<object, boolean>();
const laughing = new WeakMap<object, boolean>();

export function setWinding(who: object, on: boolean): void {
  winding.set(who, on);
}

export const isWinding = (who: object | null): boolean => !!who && winding.get(who) === true;

/** Counts a laugh down (`leftMs`, by `dtMs`) and says so; returns what is left. */
export function laughLeft(who: object, leftMs: number, dtMs: number): number {
  const left = Math.max(0, leftMs - dtMs);
  laughing.set(who, left > 0);
  return left;
}

export const isLaughing = (who: object | null): boolean => !!who && laughing.get(who) === true;
