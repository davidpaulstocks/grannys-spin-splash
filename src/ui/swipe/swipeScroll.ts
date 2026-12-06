/**
 * The maths of a swipeable grid (SwipeGrid.ts): where each tile sits, how far
 * the grid may scroll, which tile is under a finger, which rows are worth
 * building, and how a flick carries on and dies away. Pure, so it is
 * unit-tested; the component only draws and listens.
 */

/** The shape of a grid: tiles in rows of `columns`, `gap` apart, scrolling up and down inside a window. */
export interface GridShape {
  readonly columns: number;
  readonly tileWidth: number;
  readonly tileHeight: number;
  readonly gap: number;
  readonly count: number;
  /** Height of the window the grid scrolls in. */
  readonly windowHeight: number;
}

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** A finger that moved less than this far, in logical px, tapped; further and it dragged. */
export const TAP_SLOP_PX = 16;
/** A flick loses about two thirds of its speed in this long. */
const FLING_DECAY_MS = 320;
/** A flick slower than this, in px per ms, has stopped. */
const FLING_STOP_SPEED = 0.02;
/** A flick is never faster than this, in px per ms, however hard the finger went. */
const FLING_MAX_SPEED = 4;
/** Rows built beyond each edge of the window, so a swipe never shows an empty row arriving. */
const SPARE_ROWS = 1;

/** How many rows the grid has. */
export function rowCount(shape: GridShape): number {
  return Math.ceil(shape.count / Math.max(1, shape.columns));
}

/** The height of everything in the grid, top of the first row to bottom of the last. */
export function contentHeight(shape: GridShape): number {
  const rows = rowCount(shape);
  return rows <= 0 ? 0 : rows * shape.tileHeight + (rows - 1) * shape.gap;
}

/** The furthest the grid can scroll: 0 when everything already fits in the window. */
export function maxScroll(shape: GridShape): number {
  return Math.max(0, contentHeight(shape) - shape.windowHeight);
}

/** `offset` kept between the top of the grid and its furthest scroll. */
export function clampScroll(shape: GridShape, offset: number): number {
  return Math.min(maxScroll(shape), Math.max(0, offset));
}

/** The centre of tile `index`, measured from the grid's top-left corner (before any scrolling). */
export function tileCentre(shape: GridShape, index: number): Point {
  const column = index % shape.columns;
  const row = Math.floor(index / shape.columns);
  return {
    x: column * (shape.tileWidth + shape.gap) + shape.tileWidth / 2,
    y: row * (shape.tileHeight + shape.gap) + shape.tileHeight / 2,
  };
}

/** The tile under a point measured from the grid's top-left corner (scroll already added), or -1 in a gap or past the end. */
export function tileAt(shape: GridShape, x: number, y: number): number {
  if (x < 0 || y < 0) return -1;
  const pitchX = shape.tileWidth + shape.gap;
  const pitchY = shape.tileHeight + shape.gap;
  const column = Math.floor(x / pitchX);
  const row = Math.floor(y / pitchY);
  if (column >= shape.columns) return -1;
  if (x - column * pitchX > shape.tileWidth || y - row * pitchY > shape.tileHeight) return -1;
  const index = row * shape.columns + column;
  return index < shape.count ? index : -1;
}

/** The tiles worth building when scrolled to `offset`: every tile of the rows in the window and one spare row each side. */
export function shownTiles(shape: GridShape, offset: number): number[] {
  const pitchY = shape.tileHeight + shape.gap;
  const first = Math.max(0, Math.floor(offset / pitchY) - SPARE_ROWS);
  const last = Math.min(
    rowCount(shape) - 1,
    Math.floor((offset + shape.windowHeight) / pitchY) + SPARE_ROWS,
  );
  const tiles: number[] = [];
  for (let index = first * shape.columns; index < (last + 1) * shape.columns; index++) {
    if (index < shape.count) tiles.push(index);
  }
  return tiles;
}

/** The scroll that puts tile `index`'s row in the middle of the window, kept inside the grid. */
export function scrollToShow(shape: GridShape, index: number): number {
  const safe = Math.min(Math.max(0, index), Math.max(0, shape.count - 1));
  return clampScroll(shape, tileCentre(shape, safe).y - shape.windowHeight / 2);
}

/** True when a finger that went down and came up `dx`, `dy` apart tapped; false when it dragged. */
export function isTap(dx: number, dy: number): boolean {
  return Math.hypot(dx, dy) < TAP_SLOP_PX;
}

/** The speed a flick starts at: the finger's last speed, capped. */
export function flingStart(speed: number): number {
  return Math.max(-FLING_MAX_SPEED, Math.min(FLING_MAX_SPEED, speed));
}

/** A flick's speed `deltaMs` later, in px per ms: it dies away smoothly and is 0 once too slow to see. */
export function flingAfter(speed: number, deltaMs: number): number {
  const next = speed * Math.exp(-deltaMs / FLING_DECAY_MS);
  return Math.abs(next) < FLING_STOP_SPEED ? 0 : next;
}

/** The scroll thumb for a track `trackHeight` tall: how tall it is and how far down, or null when nothing scrolls. */
export function scrollThumb(
  shape: GridShape,
  offset: number,
  trackHeight: number,
  minHeight: number,
): { readonly top: number; readonly height: number } | null {
  const max = maxScroll(shape);
  if (max <= 0) return null;
  const height = Math.max(minHeight, (trackHeight * shape.windowHeight) / contentHeight(shape));
  return { top: (trackHeight - height) * (clampScroll(shape, offset) / max), height };
}
