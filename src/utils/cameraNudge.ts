/**
 * Camera nudges as offsets laid on top of the camera's fit (pure bookkeeping over a scroll,
 * unit-tested). A nudge used to remember the camera's scroll when it began and put that back at
 * its end; if the screen was refitted in between (an address bar hiding, Poki's frame resizing) it
 * put back the OLD fit and left the whole picture shifted, the wall at the bottom and Granny off
 * the screen. Now a nudge only adds and removes its own offset, and a refit forgets the offsets in
 * flight (the fit set the scroll afresh), so the camera always ends where the fit put it.
 */

/** The part of a camera this needs. */
export interface ScrollTarget {
  scrollX: number;
  scrollY: number;
}

/** One nudge in flight: the offset it has applied and the refit count it began in. */
export interface NudgeRun {
  readonly epoch: number;
  applied: number;
}

const epochs = new WeakMap<object, number>();

/** The camera's scroll has just been set by a fit: nudges in flight must not undo it. */
export function noteRefit(camera: object): void {
  epochs.set(camera, (epochs.get(camera) ?? 0) + 1);
}

/** Starts a nudge on `camera`. */
export function beginNudge(camera: object): NudgeRun {
  return { epoch: epochs.get(camera) ?? 0, applied: 0 };
}

/** Moves the camera so this nudge's offset is `amount` times (`dx`, `dy`); false when a refit has made the nudge stale. */
export function setNudge(
  camera: ScrollTarget,
  run: NudgeRun,
  dx: number,
  dy: number,
  amount: number,
): boolean {
  if ((epochs.get(camera) ?? 0) !== run.epoch) return false;
  const step = amount - run.applied;
  camera.scrollX += dx * step;
  camera.scrollY += dy * step;
  run.applied = amount;
  return true;
}

/** Takes the rest of this nudge's offset off the camera (a no-op when a refit has made it stale). */
export function endNudge(camera: ScrollTarget, run: NudgeRun, dx: number, dy: number): void {
  setNudge(camera, run, dx, dy, 0);
}
