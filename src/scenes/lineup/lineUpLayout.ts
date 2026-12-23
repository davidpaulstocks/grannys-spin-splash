/**
 * Where the Line-Up's pieces stand (pure, unit-tested in `tests/unit/lineUpLayout.test.ts`).
 * Redesigned 2026-12-23 as a picture-first carousel: one big launcher in the middle with its
 * neighbours smaller either side, its name under it, one row of buttons, big arrows at the edges
 * (beside the cards sideways, beside the buttons upright), and a "best one" button. Nothing a finger must hit is under `MIN_TAP`; an upright phone's top and
 * bottom strips stay clear (`menuTop`, `menuBottom`).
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

/** The arrows' diameter. */
export const ARROW_D = 112;
/** A neighbour's size as a share of the big card, and the card beyond it. */
export const NEAR_SCALE = 0.58;
export const FAR_SCALE = 0.36;
/** Cards past this distance from the middle are not drawn. */
export const SHOWN_SPAN = 2.6;
/** The action buttons' width (the standard and the rewarded one are always the same) and height. */
export const ACTION_W = 208;
export const ACTION_H = 96;
/** The "best one" button. */
export const BEST_W = 176;
export const BEST_H = 112;
/** The tier ribbon at a tier's first launcher. */
export const BANNER_H = 56;
export const BANNER_W = 360;
/** A flick carries the carousel on this many ms of its speed before it settles. */
export const FLICK_MS = 160;
const GAP = 24;
const NAME_H = 64;
/** The row of buttons is as tall as its tallest (the arrows sit in it upright). */
const ROW_H = Math.max(ACTION_H, ARROW_D);
const CARD_MAX = { portrait: 540, landscape: 330 } as const;
/** Upright, each neighbour peeks in at least this far from the screen's edge. */
const PEEK = 64;

export interface LineUpLayout {
  readonly back: Spot;
  readonly count: Spot;
  /** The big card's centre and its side. */
  readonly hero: Spot;
  readonly size: number;
  /** Centre to the first neighbour, and from it to the next. */
  readonly step1: number;
  readonly step2: number;
  readonly left: Spot;
  readonly right: Spot;
  readonly banner: Spot;
  readonly name: Spot;
  /** The row of buttons under the name: one in the middle, or two (`pair`) when the video is offered. */
  readonly action: Spot;
  readonly pair: readonly [Spot, Spot];
  readonly best: Spot;
  /** Where a swipe is read. */
  readonly swipe: Rect;
  readonly portrait: boolean;
}

/** The Line-Up on this screen. */
export function lineUpLayout(v: MenuView): LineUpLayout {
  const top = menuTop(v);
  const bottom = menuBottom(v);
  const left = v.left + MENU_EDGE;
  const right = v.right - MENU_EDGE;
  const cx = (v.left + v.right) / 2;
  const barY = top + BACK_DIAMETER / 2 + 8;
  const below = barY + BACK_DIAMETER / 2 + GAP;
  const width = right - left;
  let size: number;
  let heroY: number;
  let best: Spot;
  if (v.portrait) {
    // Banner, card, name, buttons, then the best button at the foot; the spare height is shared out.
    const fixed = BANNER_H + GAP + NAME_H + GAP + ROW_H + GAP + BEST_H + 2 * GAP;
    size = Math.min(CARD_MAX.portrait, width - 2 * PEEK, bottom - below - fixed);
    const spare = Math.max(0, bottom - below - fixed - size);
    heroY = below + spare * 0.35 + BANNER_H + GAP + size / 2;
    best = { x: cx, y: bottom - BEST_H / 2 - GAP / 2 };
  } else {
    const fixed = GAP + NAME_H + ACTION_H + GAP;
    size = Math.min(CARD_MAX.landscape, bottom - below - fixed);
    heroY = below + size / 2;
    best = { x: left + BEST_W / 2, y: 0 };
  }
  const nameY = heroY + size / 2 + GAP / 2 + NAME_H / 2;
  const actionY = nameY + NAME_H / 2 + (v.portrait ? ROW_H : ACTION_H) / 2 + (v.portrait ? 4 : 0);
  if (!v.portrait) best = { x: best.x, y: actionY };
  const step1 = (size * (1 + NEAR_SCALE)) / 2 + GAP;
  const step2 = (size * (NEAR_SCALE + FAR_SCALE)) / 2 + GAP;
  // Upright the arrows flank the row of buttons, leaving the cards the whole width; sideways they flank the cards.
  const arrowY = v.portrait ? actionY : heroY;
  return {
    back: { x: left + BACK_DIAMETER / 2, y: barY },
    count: { x: right - 80, y: barY },
    hero: { x: cx, y: heroY },
    size,
    step1,
    step2,
    left: { x: left + ARROW_D / 2, y: arrowY },
    right: { x: right - ARROW_D / 2, y: arrowY },
    // Upright the ribbon sits over the card; sideways it takes the top bar between back and the count.
    banner: v.portrait ? { x: cx, y: heroY - size / 2 - GAP - BANNER_H / 2 } : { x: cx, y: barY },
    name: { x: cx, y: nameY },
    action: { x: cx, y: actionY },
    pair: [
      { x: cx - ACTION_W / 2 - GAP / 2, y: actionY },
      { x: cx + ACTION_W / 2 + GAP / 2, y: actionY },
    ],
    best,
    swipe: { x: v.left, y: heroY - size / 2, width: v.right - v.left, height: size },
    portrait: v.portrait,
  };
}

/** Where a card `offset` places from the middle stands: its centre, its size as a share of the big card, how solid. */
export interface CardPose {
  readonly x: number;
  readonly y: number;
  readonly scale: number;
  readonly alpha: number;
  /** Nearer the middle draws on top. */
  readonly depth: number;
}

/** The pose of the card `offset` (its index less the carousel's position, may be fractional). */
export function cardPose(l: LineUpLayout, offset: number): CardPose {
  const a = Math.abs(offset);
  const sign = offset < 0 ? -1 : 1;
  let x: number;
  let scale: number;
  if (a <= 1) {
    x = a * l.step1;
    scale = 1 + (NEAR_SCALE - 1) * a;
  } else {
    x = l.step1 + (a - 1) * l.step2;
    scale = NEAR_SCALE + (FAR_SCALE - NEAR_SCALE) * Math.min(1, a - 1);
  }
  const alpha = a <= 1 ? 1 : Math.max(0, 1 - (a - 1) * 0.45 - Math.max(0, a - 2) * 0.9);
  return { x: l.hero.x + sign * x, y: l.hero.y, scale, alpha, depth: 20 - a * 4 };
}

/** The indices worth drawing around position `pos` of `count` cards. */
export function shownCards(pos: number, count: number): number[] {
  const out: number[] = [];
  const from = Math.max(0, Math.ceil(pos - SHOWN_SPAN));
  const to = Math.min(count - 1, Math.floor(pos + SHOWN_SPAN));
  for (let i = from; i <= to; i++) out.push(i);
  return out;
}

/** Where the carousel settles after a release at `pos` moving `speed` cards a ms. */
export function snapTarget(pos: number, speed: number, count: number): number {
  const t = Math.round(pos + speed * FLICK_MS);
  return Math.max(0, Math.min(count - 1, t));
}

/** The card under the point `x` (screen) when the carousel is at `pos`, or -1. */
export function cardAt(l: LineUpLayout, pos: number, count: number, x: number): number {
  let bestI = -1;
  let bestD = Infinity;
  for (const i of shownCards(pos, count)) {
    const p = cardPose(l, i - pos);
    const half = (l.size * p.scale) / 2;
    const d = Math.abs(x - p.x);
    if (d <= Math.max(half, MIN_TAP / 2) && d < bestD) {
      bestD = d;
      bestI = i;
    }
  }
  return bestI;
}
