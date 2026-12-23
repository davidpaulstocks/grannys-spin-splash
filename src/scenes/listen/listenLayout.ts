/**
 * Where everything stands on the listening page (pure numbers, unit-tested):
 * a title, a card saying what is playing, and one button per world in a grid
 * that is five across sideways and two across upright.
 */

/** The part of the live view this layout reads. */
export interface ListenView {
  readonly top: number;
  readonly left: number;
  readonly portrait: boolean;
}

export interface ListenLayout {
  readonly titleY: number;
  readonly home: { readonly x: number; readonly y: number };
  /** The "now playing" card: its centre and size. */
  readonly card: { readonly y: number; readonly width: number; readonly height: number };
  readonly columns: number;
  /** The first row's centre, and the distance between buttons. */
  readonly gridTop: number;
  readonly spacingX: number;
  readonly spacingY: number;
  readonly buttonWidth: number;
}

const HOME_INSET = 60;
const SIDEWAYS = {
  titleY: 44,
  cardY: 150,
  cardWidth: 780,
  gridTop: 284,
  columns: 5,
  spacingX: 250,
  spacingY: 72,
  buttonWidth: 236,
} as const;
const UPRIGHT = {
  titleY: 60,
  cardY: 190,
  cardWidth: 664,
  gridTop: 334,
  columns: 2,
  spacingX: 340,
  spacingY: 68,
  buttonWidth: 320,
} as const;
const CARD_HEIGHT = 150;
/** The extra row keeps this much of the view's width clear at its edges, and this gap between its buttons. */
const EXTRA_MARGIN = 24;
const EXTRA_GAP = 14;

/** The listening page's layout for this view. */
export function listenLayout(view: ListenView): ListenLayout {
  const shape = view.portrait ? UPRIGHT : SIDEWAYS;
  return {
    titleY: view.top + shape.titleY,
    home: { x: view.left + HOME_INSET, y: view.top + shape.titleY },
    card: { y: view.top + shape.cardY, width: shape.cardWidth, height: CARD_HEIGHT },
    columns: shape.columns,
    gridTop: view.top + shape.gridTop,
    spacingX: shape.spacingX,
    spacingY: shape.spacingY,
    buttonWidth: shape.buttonWidth,
  };
}

/** The row of three extra buttons: how far apart they stand and how wide each is, to fit a view `viewWidth` wide. */
export function extraRow(
  layout: ListenLayout,
  viewWidth: number,
): { readonly spacing: number; readonly width: number } {
  const spacing = Math.min(layout.spacingX, (viewWidth - EXTRA_MARGIN) / 3);
  return { spacing, width: Math.min(layout.buttonWidth, spacing - EXTRA_GAP) };
}

/** The centre line of the row of extra buttons under a grid of `count` buttons. */
export function extraRowY(layout: ListenLayout, count: number): number {
  return layout.gridTop + Math.ceil(count / layout.columns) * layout.spacingY;
}

/** The centre of the button at `index` in a grid of `columns`, about the screen's centre line `centreX`. */
export function gridCell(
  layout: ListenLayout,
  index: number,
  centreX: number,
): { readonly x: number; readonly y: number } {
  const column = index % layout.columns;
  const row = Math.floor(index / layout.columns);
  return {
    x: centreX + (column - (layout.columns - 1) / 2) * layout.spacingX,
    y: layout.gridTop + row * layout.spacingY,
  };
}
