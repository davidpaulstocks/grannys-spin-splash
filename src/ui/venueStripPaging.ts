/**
 * Which venues Home's strip shows, and where. The strip holds up to five
 * tiles at once; with more venues than that it pages, and the selected venue
 * is always in view. Pure maths, no Phaser, so it is unit-tested.
 */

/** Tiles on show at once on a screen held sideways (an upright one shows three: `pageSize`). */
export const STRIP_PAGE_SIZE = 5;

/** The first visible venue for a strip of `count` venues when `selected` must be in view, keeping the current `first` if it already is. */
export function firstInView(
  count: number,
  selected: number,
  first: number,
  pageSize: number = STRIP_PAGE_SIZE,
): number {
  const last = Math.max(0, count - pageSize);
  const kept = Math.min(last, Math.max(0, first));
  if (selected >= kept && selected < kept + pageSize) return kept;
  // Land the selected venue in the middle slot where there is room either side.
  const middle = Math.floor(pageSize / 2);
  return Math.min(last, Math.max(0, selected - middle));
}

/** The first visible venue after paging one screenful left (-1) or right (+1), clamped so the last page still shows five. */
export function firstAfterPaging(
  count: number,
  first: number,
  direction: -1 | 1,
  pageSize: number = STRIP_PAGE_SIZE,
): number {
  const last = Math.max(0, count - pageSize);
  return Math.min(last, Math.max(0, first + direction * pageSize));
}

/** How many tiles are on show for `count` venues. */
export function visibleCount(count: number, pageSize: number = STRIP_PAGE_SIZE): number {
  return Math.min(count, pageSize);
}

/** Whether the strip needs its arrows. */
export function needsPaging(count: number, pageSize: number = STRIP_PAGE_SIZE): boolean {
  return count > pageSize;
}

/** Horizontal centre of slot `slot` (0-based, left to right) when `shown` tiles are centred on `centreX`. */
export function slotCentreX(centreX: number, slot: number, shown: number, pitch: number): number {
  return centreX + (slot - (shown - 1) / 2) * pitch;
}
