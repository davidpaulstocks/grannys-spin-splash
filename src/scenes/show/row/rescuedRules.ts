/**
 * The rescued band's row (pure, so it is unit-tested): which freed bandleaders stand in it, newest
 * nearest Granny, and where each slot is. The row runs along the bottom of the stage on Granny's
 * free side, just above the water bar; it shows as many as fit (never more than the cap) and ends
 * in a "+N" pill when there are more.
 */

/** How tall a figure is, how far apart the slots are, and how far the first is from Granny's middle, px. */
export const ROW = {
  height: 58,
  spacing: 48,
  clearanceSideways: 130,
  clearanceUpright: 100,
  /** The row stops this far short of the view's right edge (the painted frame's posts and the FIRE button sideways). */
  edgeSideways: 190,
  edgeUpright: 30,
  capSideways: 8,
  capUpright: 5,
  /** A phone shows at most this many. */
  capLowPower: 4,
} as const;

/** What the layout needs to know about the screen. */
export interface RowFrame {
  /** Granny's middle (x) and the right edge of the view. */
  readonly grannyX: number;
  readonly viewRight: number;
  readonly portrait: boolean;
  readonly lowPower: boolean;
}

/** Where the row's slots are and who they hold. */
export interface RowLayout {
  /** The x of each shown figure's slot, nearest Granny first. */
  readonly slots: readonly number[];
  /** How many freed leaders are shown (the first `shown` of the order). */
  readonly shown: number;
  /** How many more there are than are shown (0: no pill). */
  readonly more: number;
  /** Where the "+N" pill is (the slot after the last figure), or null. */
  readonly pill: number | null;
}

/** The freed leaders of `journey` (place ids, first stop first), the place being played left out, newest (furthest along) first. */
export function rescuedOrder(
  journey: readonly string[],
  currentId: string,
  isFreed: (id: string) => boolean,
): readonly string[] {
  return journey.filter((id) => id !== currentId && isFreed(id)).reverse();
}

/** The most figures the row may hold on this screen. */
export function rowCap(frame: RowFrame): number {
  if (frame.lowPower) return ROW.capLowPower;
  return frame.portrait ? ROW.capUpright : ROW.capSideways;
}

/** How many slots fit between Granny and the view's edge. */
export function slotsThatFit(frame: RowFrame): number {
  const first = firstSlotX(frame);
  const limit = frame.viewRight - (frame.portrait ? ROW.edgeUpright : ROW.edgeSideways);
  return Math.max(0, Math.floor((limit - first) / ROW.spacing) + 1);
}

/** The x of the slot nearest Granny (her free side is to the right). */
export function firstSlotX(frame: RowFrame): number {
  return frame.grannyX + (frame.portrait ? ROW.clearanceUpright : ROW.clearanceSideways);
}

/** The layout for `count` freed leaders (none: an empty row). */
export function rowLayout(frame: RowFrame, count: number): RowLayout {
  const room = Math.min(rowCap(frame), slotsThatFit(frame));
  const first = firstSlotX(frame);
  const at = (i: number): number => first + i * ROW.spacing;
  if (count <= 0 || room <= 0) return { slots: [], shown: 0, more: 0, pill: null };
  if (count <= room) {
    return {
      slots: Array.from({ length: count }, (_, i) => at(i)),
      shown: count,
      more: 0,
      pill: null,
    };
  }
  const shown = room - 1;
  return {
    slots: Array.from({ length: shown }, (_, i) => at(i)),
    shown,
    more: count - shown,
    pill: at(shown),
  };
}
