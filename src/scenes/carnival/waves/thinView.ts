/** What is in view in the open now, written by the wave show each frame and read by the wave flow (so the flow, a pure machine, needs no scene). */

let visible: number | null = null;

/** Sets the count of creatures in view in the open (null: unknown, the flow falls back to what is alive). */
export function setVisibleInOpen(n: number | null): void {
  visible = n;
}

/** The count in view in the open, or `alive` when nobody has said. */
export function visibleOr(alive: number): number {
  return visible === null ? alive : Math.min(visible, alive);
}

/** The raw count in view in the open (-1 when nobody has said): for the measuring tool. */
export function visibleRaw(): number {
  return visible ?? -1;
}

/** Whether the wave show has said what is in view (the WP8 rules need it; a bare flow, as in a unit test, has no eyes). */
export function visibleKnown(): boolean {
  return visible !== null;
}
