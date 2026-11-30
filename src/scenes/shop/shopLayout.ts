/**
 * Where the Shop's pieces stand (pure: it is given the view, so it is unit-tested). Sideways: the
 * granny selector on the left, the stage in the middle with the gun rack under it, the gun selector
 * and its card on the right, the buttons along the bottom. Upright, the same pieces are stacked: the
 * stage, then the two selectors side by side with the talent card and the gun card under them, then
 * the rack, then the buttons.
 */

export interface ShopView {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly height: number;
  readonly portrait: boolean;
}

export interface Spot {
  readonly x: number;
  readonly y: number;
}

export interface ShopLayout {
  readonly vault: Spot;
  readonly titleY: number;
  readonly stage: Spot;
  readonly grannySelector: Spot;
  readonly talentCard: Spot;
  readonly gunSelector: Spot;
  readonly gunCard: Spot;
  readonly rack: Spot;
  readonly done: Spot;
  readonly ad: Spot;
  readonly buttonMinWidth: number;
  /** Where toasts about a choice appear. */
  readonly toastY: number;
}

const CENTRE_X = 640;
const PORTRAIT_BASE_HEIGHT = 1280;

function landscape(v: ShopView): ShopLayout {
  return {
    vault: { x: v.left + 104, y: 50 },
    titleY: 110,
    stage: { x: CENTRE_X, y: 365 },
    grannySelector: { x: 150, y: 365 },
    talentCard: { x: 150, y: 540 },
    gunSelector: { x: 1130, y: 365 },
    gunCard: { x: 1130, y: 598 },
    rack: { x: CENTRE_X, y: 590 },
    done: { x: 470, y: 678 },
    ad: { x: 830, y: 678 },
    buttonMinWidth: 340,
    toastY: 490,
  };
}

function portrait(v: ShopView): ShopLayout {
  const t = v.top;
  // Everything under the title moves down by half of whatever a taller screen adds.
  const mid = t + Math.max(0, v.height - PORTRAIT_BASE_HEIGHT) / 2;
  const leftColumn = v.left + 24 + 105;
  const rightColumn = v.right - 24 - 115;
  return {
    vault: { x: v.left + 104, y: t + 50 },
    titleY: t + 118,
    stage: { x: CENTRE_X, y: mid + 360 },
    grannySelector: { x: leftColumn, y: mid + 662 },
    talentCard: { x: leftColumn, y: mid + 842 },
    gunSelector: { x: rightColumn, y: mid + 662 },
    gunCard: { x: rightColumn, y: mid + 890 },
    rack: { x: CENTRE_X, y: mid + 1052 },
    done: { x: CENTRE_X - 175, y: mid + 1164 },
    ad: { x: CENTRE_X + 172, y: mid + 1164 },
    buttonMinWidth: 300,
    toastY: mid + 870,
  };
}

/** The Shop's layout for this view. */
export function shopLayout(v: ShopView): ShopLayout {
  return v.portrait ? portrait(v) : landscape(v);
}

/** A frame may be stretched this much along the screen's long side before it starts to be cropped instead. */
export const FRAME_MAX_STRETCH = 1.1;

/**
 * The scale (across and down) at which the Shop's painted frame, `pictureW` x `pictureH`, frames a
 * screen `viewW` x `viewH`. The frame should hug all four edges, but screens are longer than the
 * painting: it is stretched along the long side by up to `FRAME_MAX_STRETCH` (not enough to notice
 * in swirls), and only what is left is covered by scaling up, which crops a little off the sides.
 */
export function frameFit(
  viewW: number,
  viewH: number,
  pictureW: number,
  pictureH: number,
): { readonly x: number; readonly y: number } {
  const across = viewW / pictureW;
  const down = viewH / pictureH;
  if (down >= across) {
    const y = Math.max(across, down / FRAME_MAX_STRETCH);
    return { x: y, y: Math.min(down, y * FRAME_MAX_STRETCH) };
  }
  const x = Math.max(down, across / FRAME_MAX_STRETCH);
  return { x: Math.min(across, x * FRAME_MAX_STRETCH), y: x };
}
