/**
 * Where the end-of-place moment's parts stand (pure, unit-tested), in the game's logical px.
 * Upright, top to bottom: the map card, the singer just won (with room beside it for the launcher
 * the cage also gave), the band in one row on the ground above Granny's launcher. Sideways: the card
 * on the left, the singer in the middle, the band in two groups either side of the launcher.
 * Nothing here ever covers the launcher or the HUD's corners.
 */

import type { RowSlot } from './winRules';

export interface WinView {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
  readonly portrait: boolean;
}

export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export interface WinLayout {
  /** The map card: its centre and size. */
  readonly card: Rect;
  /** The singer: where its feet stand and how tall it is. */
  readonly hero: { readonly x: number; readonly y: number; readonly h: number };
  /** The three stars' row over its head, and the coin tally under its feet. */
  readonly starsY: number;
  readonly tallyY: number;
  /** The band: the ground line, a singer's height and the gap between two. */
  readonly row: { readonly feetY: number; readonly figureH: number; readonly pitch: number };
  /** Where the card comes to rest once the singer has joined the band (its own place when a launcher is held up beside the singer). */
  readonly cardRestY: number;
  readonly portrait: boolean;
  readonly centreX: number;
  /** Half the gap the sideways band leaves for the launcher. */
  readonly sideGap: number;
}

/** The card is this shape (the pictures `tools/cut-journey.py` cuts are too). */
export const CARD_ASPECT = 1.6;
const HUD_STRIP_PX = 96;
const EDGE_PX = 20;
/** The room the three stars take over the singer's head. */
const STARS_ROOM = 70;
/** The room the coin tally takes under its feet. */
const TALLY_ROOM = 62;
/** Where the launcher the cage gave is held up, from the view's centre (the prize's own numbers: `prizeRules.PRIZE_SHOW`). */
export const PRIZE_SPOT = { portraitX: 190, landscapeX: 240, lift: 120, halfW: 115 } as const;
/** The launcher's top when no launcher is drawn, from the view's bottom (upright). */
const RIG_TOP_FROM_BOTTOM = { portrait: 448 } as const;

export function winLayout(v: WinView, rigTop: number | null, hasPrize: boolean): WinLayout {
  const cx = v.left + v.width / 2;
  const cy = v.top + v.height / 2;
  const bottom = v.top + v.height;
  if (v.portrait) {
    const heroH = Math.min(240, Math.max(170, v.height * 0.14));
    const figureH = v.height >= 1400 ? 100 : 86;
    const feetY = (rigTop ?? bottom - RIG_TOP_FROM_BOTTOM.portrait) - 26;
    const pitch = (v.width - EDGE_PX * 2 - SHELF_PAD * 2) / 7;
    // The card takes what the singer (with its stars and tally) and the band leave between the HUD and the shelf.
    const open = feetY - figureH - SHELF_OVER - (v.top + HUD_STRIP_PX);
    const h = Math.min(
      (v.width - EDGE_PX * 2) / CARD_ASPECT,
      v.height * 0.275,
      open - STARS_ROOM - heroH - TALLY_ROOM,
    );
    const w = h * CARD_ASPECT;
    const cardY = v.top + HUD_STRIP_PX + h / 2;
    // Level with the launcher held up beside it, but always clear of the card (its stars too).
    const heroMid = Math.max(cy - PRIZE_SPOT.lift, cardY + h / 2 + STARS_ROOM + heroH / 2);
    // With nothing held up beside the singer the card comes down to the middle of the open stage.
    const openMid = (v.top + HUD_STRIP_PX + feetY - figureH - SHELF_OVER - 24) / 2;
    return {
      card: { x: cx, y: cardY, w, h },
      cardRestY: hasPrize ? cardY : Math.max(cardY, openMid),
      hero: { x: cx - (hasPrize ? 108 : 0), y: heroMid + heroH / 2, h: heroH },
      starsY: heroMid - heroH / 2 - 30,
      tallyY: heroMid + heroH / 2 + 34,
      row: { feetY, figureH, pitch },
      portrait: true,
      centreX: cx,
      sideGap: 0,
    };
  }
  const w = Math.min(500, v.width * 0.38);
  const h = w / CARD_ASPECT;
  const heroH = 216;
  const heroMid = cy - PRIZE_SPOT.lift + 26;
  const figureH = 96;
  const feetY = bottom - 30;
  return {
    card: { x: cx - 348, y: v.top + 104 + h / 2, w, h },
    cardRestY: v.top + 104 + h / 2,
    hero: { x: cx + (hasPrize ? 30 : 40), y: heroMid + heroH / 2, h: heroH },
    starsY: heroMid - heroH / 2 - 28,
    tallyY: heroMid + heroH / 2 + 30,
    row: { feetY, figureH, pitch: 100 },
    portrait: false,
    centreX: cx,
    sideGap: 190,
  };
}

/** The paper the band stands on, and the gap kept inside its edge. */
const SHELF_PAD = 12;
const SHELF_OVER = 30;

/**
 * Where each of the row's singers stands, in the plan's order. Upright they are one row from the
 * left of the shelf (its last place is the counter's); sideways those up to the new one close in on
 * the launcher from the left and the rest from the right.
 */
export function rowXs(l: WinLayout, plan: readonly RowSlot[]): number[] {
  const p = l.row.pitch;
  if (l.portrait) {
    const first = l.centreX - 3 * p;
    return plan.map((_, i) => first + i * p);
  }
  const newAt = plan.findIndex((s) => s.role === 'new');
  return plan.map((_, i) =>
    i <= newAt
      ? l.centreX - l.sideGap - (newAt - i) * p
      : l.centreX + l.sideGap + (i - newAt - 1) * p,
  );
}

/** The shelves of paper the band stands on (one upright, one each side of the launcher sideways) and where the counter is written. */
export function rowFrame(
  l: WinLayout,
  plan: readonly RowSlot[],
): { shelves: Rect[]; counter: { x: number; y: number } } {
  const p = l.row.pitch;
  const h = l.row.figureH + SHELF_OVER + SHELF_PAD;
  const y = l.row.feetY + SHELF_PAD - h / 2;
  if (l.portrait)
    return {
      shelves: [{ x: l.centreX, y, w: 7 * p + SHELF_PAD * 2, h }],
      counter: { x: l.centreX + 3 * p, y },
    };
  const before = plan.findIndex((s) => s.role === 'new') + 1;
  const after = plan.length - before;
  const side = (from: number, cells: number, dir: number): Rect => ({
    x: from + (dir * (cells - 1) * p) / 2,
    y,
    w: cells * p + SHELF_PAD * 2,
    h,
  });
  return {
    shelves: [side(l.centreX - l.sideGap, before, -1), side(l.centreX + l.sideGap, after + 1, 1)],
    counter: { x: l.centreX + l.sideGap + after * p, y },
  };
}

/** A box round a thing standing on `feetY`, for the overlap checks. */
export function standing(x: number, feetY: number, h: number, w: number = h * 0.9): Rect {
  return { x, y: feetY - h / 2, w, h };
}

/** Whether two boxes (centre and size) overlap by more than `slack` px each way. */
export function overlaps(a: Rect, b: Rect, slack = 0): boolean {
  return (
    Math.abs(a.x - b.x) < (a.w + b.w) / 2 - slack && Math.abs(a.y - b.y) < (a.h + b.h) / 2 - slack
  );
}
