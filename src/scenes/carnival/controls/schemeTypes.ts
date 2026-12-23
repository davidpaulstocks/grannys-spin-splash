/** What every control scheme looks like to the blaster. */

export interface Scheme {
  /** Per frame, ms. */
  update?(dtMs: number): void;
  /** Whether the scene's crosshair shows. */
  cross(moved: boolean, touch: boolean): boolean;
  /** Granny's hands were hit: a shot being readied is dropped (schemes with nothing to ready leave it out). */
  drop?(): void;
  destroy(): void;
}

/** Pointer ids a control (the FIRE button, the switch) has taken: no scheme treats them as a wall press. */
const claimed = new Set<number>();
export const claim = (id: number): void => void claimed.add(id);
export const unclaim = (id: number): void => void claimed.delete(id);
export const isClaimed = (id: number): boolean => claimed.has(id);
