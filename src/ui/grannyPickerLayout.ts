/**
 * Where the granny picker's panel and tiles stand (pure, unit-tested): one row of six on a screen
 * held sideways, two rows of three on one held upright.
 */

export const PICKER_TILE_WIDTH = 176;
export const PICKER_TILE_HEIGHT = 400;
export const PICKER_TILE_GAP = 12;
/** From the panel's top edge to the tiles (room for the ribbon), and from the tiles to its bottom edge. */
const PANEL_HEAD = 50;
const PANEL_FOOT = 26;
const PANEL_SIDE = 24;
const CENTRE_X = 640;
const LANDSCAPE_PANEL_Y = 366;
/** Upright, the panel sits a little above the screen's middle so CLOSE fits under it. */
const PORTRAIT_PANEL_Y = 330;
const PORTRAIT_PER_ROW = 3;
/** CLOSE sits this far under the panel's bottom edge. */
const CLOSE_BELOW = 60;

export interface PickerLayout {
  readonly panel: {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
  };
  /** Each tile's centre x and top edge, in the order of the grannies. */
  readonly tiles: readonly { readonly x: number; readonly top: number }[];
  readonly closeY: number;
}

/** The picker's layout for `count` grannies. */
export function pickerLayout(count: number, portrait: boolean): PickerLayout {
  const perRow = portrait ? PORTRAIT_PER_ROW : Math.max(1, count);
  const rows = Math.max(1, Math.ceil(count / perRow));
  const rowWidth = perRow * PICKER_TILE_WIDTH + (perRow - 1) * PICKER_TILE_GAP;
  const width = rowWidth + PANEL_SIDE * 2;
  const height = PANEL_HEAD + rows * PICKER_TILE_HEIGHT + (rows - 1) * PICKER_TILE_GAP + PANEL_FOOT;
  const y = portrait ? PORTRAIT_PANEL_Y : LANDSCAPE_PANEL_Y;
  const top = y - height / 2 + PANEL_HEAD;
  const tiles = Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / perRow);
    const inRow = Math.min(perRow, count - row * perRow);
    const col = i % perRow;
    const thisRowWidth = inRow * PICKER_TILE_WIDTH + (inRow - 1) * PICKER_TILE_GAP;
    return {
      x:
        CENTRE_X -
        thisRowWidth / 2 +
        PICKER_TILE_WIDTH / 2 +
        col * (PICKER_TILE_WIDTH + PICKER_TILE_GAP),
      top: top + row * (PICKER_TILE_HEIGHT + PICKER_TILE_GAP),
    };
  });
  return { panel: { x: CENTRE_X, y, width, height }, tiles, closeY: y + height / 2 + CLOSE_BELOW };
}
