/** The corner cage's story clock while the villain from second 0 owns it (read by `arcFrame`): undefined in every other scene and round. */

const clocks = new WeakMap<object, () => number | undefined>();

/** `owner` is the scene's `CarnivalState`. */
export function setOpeningClock(owner: object, clock: () => number | undefined): void {
  clocks.set(owner, clock);
}

/** The clock `ArcStage` should read for `owner`, or undefined (the cold open's own, or the round's). */
export function openingArcClock(owner: object): number | undefined {
  return clocks.get(owner)?.();
}
