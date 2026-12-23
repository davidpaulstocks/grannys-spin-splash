/**
 * Where the Line-Up's pieces stand (pure, unit-tested in `tests/unit/lineUpLayout.test.ts`;
 * docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 8.1). One row of launchers standing on one
 * ground line at their true relative sizes (by scale class), smallest on the left, swiped sideways;
 * a panel for the one chosen (on top upright, a column on the left sideways); nine tier dots to jump
 * with. Nothing a finger must hit is under `MIN_TAP`, and an upright phone's top and bottom strips
 * stay clear (`menuTop`, `menuBottom`).
 */

import {
  BACK_DIAMETER,
  MENU_EDGE,
  MIN_TAP,
  menuBottom,
  menuTop,
  type MenuView,
  type Rect,
  type Spot,
} from '../../ui/menu/menuFrame';

/** A launcher is drawn at this share of the row's standing height, by scale class S1 to S6. */
export const CLASS_HEIGHT: readonly number[] = [0.42, 0.52, 0.64, 0.76, 0.9, 1.0];
/** A cell is its drawing's width plus this, and never narrower than `CELL_MIN`. */
export const CELL_PAD = 32;
export const CELL_MIN = 160;
/** The row's height (upright / at most sideways) and the floor band under the launchers. */
export const ROW_HEIGHT = { portrait: 420, landscape: 400 } as const;
export const FLOOR_PX = 22;
/** Sideways the panel is a column this wide. */
export const PANEL_SIDE_WIDTH = 340;
/** A tier dot (and its tap zone). */
export const DOT_PX = MIN_TAP;
const GAP = 16;
const DOT_GAP_MIN = 0;
/** The top bar: the back button and the count beside it. */
const BAR_PX = BACK_DIAMETER + 28;
/** Upright, the panel is never shorter than this (the row gives way first). */
const PANEL_MIN_UPRIGHT = 300;

/** One launcher's place in the row, from the row's left edge before any scroll. */
export interface Cell {
  readonly x: number;
  readonly width: number;
  /** How tall it is drawn (its picture is fitted in a square this size, standing on the ground). */
  readonly drawH: number;
}

export interface Dot {
  readonly tier: number;
  readonly x: number;
  readonly y: number;
}

export interface LineUpLayout {
  readonly back: Spot;
  readonly count: Spot;
  readonly panel: Rect;
  /** The window the row scrolls in. */
  readonly row: Rect;
  /** The ground line, as a y on screen. */
  readonly groundY: number;
  readonly cells: readonly Cell[];
  readonly contentWidth: number;
  readonly dots: readonly Dot[];
}

/** The tier dots laid out in as few lines as fit `area`, centred, each `DOT_PX` across. */
export function dotGrid(area: Rect, tiers: number): Dot[] {
  const perLine = Math.max(1, Math.floor((area.width + DOT_GAP_MIN) / (DOT_PX + DOT_GAP_MIN)));
  const dots: Dot[] = [];
  for (let t = 0; t < tiers; t++) {
    const line = Math.floor(t / perLine);
    const inLine = Math.min(perLine, tiers - line * perLine);
    const gap = inLine > 1 ? Math.min(GAP, (area.width - inLine * DOT_PX) / (inLine - 1)) : 0;
    const span = inLine * DOT_PX + (inLine - 1) * gap;
    const i = t - line * perLine;
    dots.push({
      tier: t,
      x: area.x + (area.width - span) / 2 + i * (DOT_PX + gap) + DOT_PX / 2,
      y: area.y + line * (DOT_PX + GAP) + DOT_PX / 2,
    });
  }
  return dots;
}

/** How tall the dots take in `width`. */
export function dotsHeight(width: number, tiers: number): number {
  const perLine = Math.max(1, Math.floor((width + DOT_GAP_MIN) / (DOT_PX + DOT_GAP_MIN)));
  const lines = Math.ceil(tiers / perLine);
  return lines * DOT_PX + (lines - 1) * GAP;
}

/** Each launcher's cell along the row, by its scale class (1 to 6), for a row of standing height `standH`. */
export function cellsFor(scales: readonly number[], standH: number): Cell[] {
  let x = 0;
  return scales.map((s) => {
    const drawH = Math.round(standH * (CLASS_HEIGHT[Math.max(1, Math.min(6, s)) - 1] ?? 1));
    const width = Math.max(CELL_MIN, drawH + CELL_PAD);
    const cell = { x, width, drawH };
    x += width;
    return cell;
  });
}

/** The Line-Up on this screen for launchers of `scales`, with `tiers` dots. */
export function lineUpLayout(v: MenuView, scales: readonly number[], tiers: number): LineUpLayout {
  const top = menuTop(v);
  const bottom = menuBottom(v);
  const left = v.left + MENU_EDGE;
  const right = v.right - MENU_EDGE;
  const barY = top + BACK_DIAMETER / 2 + 8;
  const contentTop = top + BAR_PX;
  let panel: Rect;
  let row: Rect;
  let dotsArea: Rect;
  if (v.portrait) {
    const width = right - left;
    const dh = dotsHeight(width, tiers);
    const dotsTop = bottom - dh;
    const rowH = Math.min(
      ROW_HEIGHT.portrait,
      dotsTop - GAP - (contentTop + PANEL_MIN_UPRIGHT + GAP),
    );
    row = { x: left, y: dotsTop - GAP - rowH, width, height: rowH };
    panel = { x: left, y: contentTop, width, height: row.y - GAP - contentTop };
    dotsArea = { x: left, y: dotsTop, width, height: dh };
  } else {
    panel = { x: left, y: contentTop, width: PANEL_SIDE_WIDTH, height: bottom - contentTop };
    const rx = panel.x + panel.width + GAP;
    const width = right - rx;
    const dh = dotsHeight(width, tiers);
    const dotsTop = bottom - dh;
    const rowH = Math.min(ROW_HEIGHT.landscape, dotsTop - GAP - contentTop);
    row = { x: rx, y: dotsTop - GAP - rowH, width, height: rowH };
    dotsArea = { x: rx, y: dotsTop, width, height: dh };
  }
  const cells = cellsFor(scales, row.height - FLOOR_PX);
  const last = cells[cells.length - 1];
  return {
    back: { x: left + BACK_DIAMETER / 2, y: barY },
    count: { x: right - 90, y: barY },
    panel,
    row,
    groundY: row.y + row.height - FLOOR_PX,
    cells,
    contentWidth: last ? last.x + last.width : 0,
    dots: dotGrid(dotsArea, tiers),
  };
}

/** The furthest the row scrolls. */
export function maxRowScroll(l: LineUpLayout): number {
  return Math.max(0, l.contentWidth - l.row.width);
}

/** `offset` kept inside the row. */
export function clampRowScroll(l: LineUpLayout, offset: number): number {
  return Math.min(maxRowScroll(l), Math.max(0, offset));
}

/** The scroll that puts cell `index` in the middle of the window. */
export function scrollToCell(l: LineUpLayout, index: number): number {
  const c = l.cells[Math.max(0, Math.min(l.cells.length - 1, index))];
  return c ? clampRowScroll(l, c.x + c.width / 2 - l.row.width / 2) : 0;
}

/** The cell under `x` measured from the row's left edge with the scroll added, or -1. */
export function cellAt(l: LineUpLayout, x: number): number {
  let lo = 0;
  let hi = l.cells.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const c = l.cells[mid] as Cell;
    if (x < c.x) hi = mid - 1;
    else if (x >= c.x + c.width) lo = mid + 1;
    else return mid;
  }
  return -1;
}

/** The cells worth building when scrolled to `offset`: those in the window and half a window either side. */
export function shownCells(l: LineUpLayout, offset: number): number[] {
  const from = offset - l.row.width / 2;
  const to = offset + l.row.width * 1.5;
  const out: number[] = [];
  l.cells.forEach((c, i) => {
    if (c.x + c.width >= from && c.x <= to) out.push(i);
  });
  return out;
}

/** Where the panel's pieces stand: the picture, the name, the three chips and the button. */
export interface PanelLayout {
  readonly picture: Rect;
  readonly name: Spot;
  readonly chips: readonly Spot[];
  readonly button: Spot;
}

const CHIP_PX = 64;

/** The panel's insides: side by side when it is wide, stacked when tall. */
export function panelLayout(p: Rect): PanelLayout {
  const pad = GAP;
  const wide = p.width > p.height * 1.3;
  if (wide) {
    const size = Math.min(p.height - 2 * pad, p.width * 0.48);
    const picture = { x: p.x + pad, y: p.y + (p.height - size) / 2, width: size, height: size };
    const cx = picture.x + size + (p.x + p.width - picture.x - size) / 2;
    return {
      picture,
      name: { x: cx, y: p.y + p.height * 0.2 },
      chips: [-1, 0, 1].map((k) => ({ x: cx + k * (CHIP_PX + pad), y: p.y + p.height * 0.47 })),
      button: { x: cx, y: p.y + p.height * 0.77 },
    };
  }
  const size = Math.min(p.width - 2 * pad, p.height * 0.48);
  const cx = p.x + p.width / 2;
  const picture = { x: cx - size / 2, y: p.y + pad, width: size, height: size };
  const below = picture.y + size;
  const rest = p.y + p.height - below;
  return {
    picture,
    name: { x: cx, y: below + rest * 0.16 },
    chips: [-1, 0, 1].map((k) => ({ x: cx + k * (CHIP_PX + pad), y: below + rest * 0.42 })),
    button: { x: cx, y: below + rest * 0.74 },
  };
}
