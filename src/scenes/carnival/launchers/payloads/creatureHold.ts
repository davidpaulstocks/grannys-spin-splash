/**
 * The `pay` arm's two holds on a creature, each read by `CarnivalTarget` through one small hook (round 4,
 * the only shared file the phase-3 payloads touch): a frozen creature's own motion stops (`isFrozen`,
 * the freeze), and a pulled one is drawn and hit at an offset added to where its motion puts it
 * (`pullX`, `pullY`, the vortex). Kept by the payloads' effects (`FreezeFx`, `VortexFx`), only ever for a
 * plain creature (never a boss or a prop), and empty with the arm off, so nothing changes then.
 * The Garden diorama's cover (`src/r3d/diorama/`) adds a third: a creature behind a bush is drawn at an
 * offset of its own and, while the leaves cover it, cannot be hit. Empty with the diorama off.
 */

const frozen = new Set<object>();
const pulls = new Map<object, { x: number; y: number }>();

interface Hide {
  readonly x: number;
  readonly y: number;
  readonly covered: boolean;
}
const hides = new Map<object, Hide>();
/** Creatures playing hide and seek (`peek/`): their place is given them, their own path stands still. */
const posted = new Set<object>();

/** Whether creature `t` is at a hiding place (its own path stands still, no lead). */
export const isPosted = (t: object): boolean => posted.size > 0 && posted.has(t);
/** Whether creature `t`'s own path stands still now. */
export const isStill = (t: object): boolean => isFrozen(t) || isPosted(t);

/** Gives creature `t` to hide and seek (`on`) or back to its own path. */
export function setPosted(t: object, on: boolean): void {
  if (on) posted.add(t);
  else posted.delete(t);
}

/** Whether creature `t` is frozen (its motion is held still). */
export function isFrozen(t: object): boolean {
  return frozen.size > 0 && frozen.has(t);
}

/** The vortex's offset on creature `t`, px across (0 when none). */
export function pullX(t: object): number {
  return (pulls.size > 0 ? (pulls.get(t)?.x ?? 0) : 0) + (hides.get(t)?.x ?? 0);
}

/** The vortex's offset on creature `t`, px down (0 when none). */
export function pullY(t: object): number {
  return (pulls.size > 0 ? (pulls.get(t)?.y ?? 0) : 0) + (hides.get(t)?.y ?? 0);
}

/** Freezes creature `t` (`on`) or lets it go. */
export function setFrozen(t: object, on: boolean): void {
  if (on) frozen.add(t);
  else frozen.delete(t);
}

/** Sets the vortex's offset on creature `t`, or takes it off (`null`). */
export function setPull(t: object, at: { x: number; y: number } | null): void {
  if (at) pulls.set(t, at);
  else pulls.delete(t);
}

/** Whether leaves cover creature `t` now (water cannot reach it). */
export function isCovered(t: object): boolean {
  return hides.get(t)?.covered ?? false;
}

/** Sets where the cover's play draws creature `t`, off its own path, or lets it go (`null`). */
export function setHide(t: object, at: Hide | null): void {
  if (at) hides.set(t, at);
  else hides.delete(t);
}

/** Lets every creature go (a clear, or the scene's end). */
export function clearHolds(): void {
  frozen.clear();
  pulls.clear();
  hides.clear();
  posted.clear();
}
