/** Where the wave beats stand (pure, unit-tested): nothing of them reaches into the bottom 40% of the screen, where the play is. */

/** The view's edges, as `view` reports them. */
export interface ViewBox {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  readonly centreX: number;
  readonly centreY: number;
}

/** Overlays stay above this share of the view's height (the bottom 40% is the play zone). */
export const OVERLAY_BOTTOM_SHARE = 0.6;
const ICON_MAX_PX = 76;
const ICON_MIN_PX = 44;
const ROW_BELOW_BANNER_PX = 34;
const HUD_CLEAR_PX = 120;
const BANNER_HALF_PX = 40;
const BANNER_UP_PX = 40;
const STAMP_RADIUS = 64;
const METER_TOP_PX = 84;
const METER_MARGIN_PX = 22;
const METER_SLOT_PX = 22;
const METER_SLOT_SMALL_PX = 16;
const METER_SMALL_AT = 12;
const METER_GAP_PX = 4;

export interface WaveLayout {
  /** The theme's pictures under the banner word: how many, how big, and their row's height. */
  readonly iconCount: number;
  readonly iconSize: number;
  readonly iconGap: number;
  readonly rowY: number;
  /** The clear stamp's middle and radius, above the banner word. */
  readonly stampX: number;
  readonly stampY: number;
  readonly stampR: number;
  /** The lowest y any beat draws to. */
  readonly lowest: number;
}

/** The layout for a view. */
export function waveLayout(v: ViewBox): WaveLayout {
  const height = v.bottom - v.top;
  const width = v.right - v.left;
  const limit = v.top + height * OVERLAY_BOTTOM_SHARE;
  const iconSize = Math.round(Math.max(ICON_MIN_PX, Math.min(ICON_MAX_PX, width / 7)));
  const iconGap = Math.round(iconSize * 0.2);
  const iconCount = Math.max(3, Math.min(5, Math.floor((width - 80) / (iconSize + iconGap))));
  const rowY = Math.min(v.centreY + ROW_BELOW_BANNER_PX, limit - iconSize / 2 - 6);
  const lo = v.top + HUD_CLEAR_PX + STAMP_RADIUS;
  const hi = Math.max(lo, v.centreY - BANNER_UP_PX - BANNER_HALF_PX - 4 - STAMP_RADIUS);
  const stampY = Math.min(hi, Math.max(lo, v.centreY - 150));
  return {
    iconCount,
    iconSize,
    iconGap,
    rowY,
    stampX: v.centreX,
    stampY,
    stampR: STAMP_RADIUS,
    lowest: Math.max(rowY + iconSize / 2, stampY + STAMP_RADIUS),
  };
}

export interface MeterLayout {
  readonly slot: number;
  readonly gap: number;
  readonly y: number;
  /** x of slot i's centre. */
  x(i: number): number;
}

/** The progress row's layout: right-aligned under the wave dots, below the chain meter and clear of the word area. */
export function meterLayout(v: ViewBox, count: number): MeterLayout {
  const slot = count > METER_SMALL_AT ? METER_SLOT_SMALL_PX : METER_SLOT_PX;
  const gap = slot + METER_GAP_PX;
  const start = v.right - METER_MARGIN_PX - count * gap;
  return { slot, gap, y: v.top + METER_TOP_PX, x: (i) => start + i * gap + gap / 2 };
}

/** Where the boss's looming shadow stands: centred, above the middle, kept out of the play zone. */
export function shadowLayout(v: ViewBox, size: number, up: number): { x: number; y: number } {
  const limit = v.top + (v.bottom - v.top) * OVERLAY_BOTTOM_SHARE;
  return { x: v.centreX, y: Math.min(v.centreY - up, limit - size / 2 - 6) };
}
