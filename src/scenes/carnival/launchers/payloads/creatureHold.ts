/**
 * The `pay` arm's two holds on a creature, each read by `CarnivalTarget` through one small hook (round 4,
 * the only shared file the phase-3 payloads touch): a frozen creature's own motion stops (`isFrozen`,
 * the freeze), and a pulled one is drawn and hit at an offset added to where its motion puts it
 * (`pullX`, `pullY`, the vortex). Kept by the payloads' effects (`FreezeFx`, `VortexFx`), only ever for a
 * plain creature (never a boss or a prop), and empty with the arm off, so nothing changes then.
 */

const frozen = new Set<object>();
const pulls = new Map<object, { x: number; y: number }>();

/** Whether creature `t` is frozen (its motion is held still). */
export function isFrozen(t: object): boolean {
  return frozen.size > 0 && frozen.has(t);
}

/** The vortex's offset on creature `t`, px across (0 when none). */
export function pullX(t: object): number {
  return pulls.size > 0 ? (pulls.get(t)?.x ?? 0) : 0;
}

/** The vortex's offset on creature `t`, px down (0 when none). */
export function pullY(t: object): number {
  return pulls.size > 0 ? (pulls.get(t)?.y ?? 0) : 0;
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

/** Lets every creature go (a clear, or the scene's end). */
export function clearHolds(): void {
  frozen.clear();
  pulls.clear();
}
