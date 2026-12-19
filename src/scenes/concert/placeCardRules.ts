/** When a place shows its name card (pure, unit-tested). */

/** True for a place after the Garden (index 1 or more) that has not been freed yet. */
export function placeCardDue(placeIndex: number, complete: boolean): boolean {
  return placeIndex >= 1 && !complete;
}
