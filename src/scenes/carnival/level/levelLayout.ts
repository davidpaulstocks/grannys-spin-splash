/** Where the level bar sits (pure, unit-tested): top centre, clear of the pause button, the Line-Up badge, the cage and the hearts. */

import {
  collectionRect,
  heartsRect,
  hudRects,
  pauseRect,
  type HudRect,
  type HudView,
} from '../hud/hudLayout';
import { HUD } from '../hud/hud.data';
import { LEVEL_BAR } from './level.data';

/** The bar's parts, logical px: the whole box, the level badge's centre and radius, the fill's span and the icon's centre. */
export interface LevelBarLayout {
  readonly rect: HudRect;
  readonly badgeX: number;
  readonly badgeR: number;
  readonly fillLeft: number;
  readonly fillW: number;
  readonly iconX: number;
  /** Whether the next power's icon has room at the end (not on a narrow upright row: the steps need it). */
  readonly showIcon: boolean;
  readonly y: number;
}

const overlapsY = (a: HudRect, top: number, h: number): boolean => a.y < top + h && a.y + a.h > top;

/**
 * The bar for view `v` with `slots` heart slots shown. Sideways it stands in the top row between the
 * Line-Up badge and the hearts; upright (where that gap is too narrow for four hearts) it stands a row
 * lower, under the badge, between the cage and the next launcher's column.
 */
export function levelBarLayout(v: HudView, slots: number): LevelBarLayout {
  const k = v.portrait ? 'portrait' : 'landscape';
  const h = LEVEL_BAR.h[k];
  const air = LEVEL_BAR.airPx;
  const badgeR = h / 2 + 9;
  const others = hudRects(v, slots).filter((r) => r.name !== 'hearts');
  const hearts = heartsRect(v, slots);
  const all = [...others.map((r) => r.rect), hearts];
  // Upright it shares the hearts' row (between the pause and the hearts) now the Line-Up badge is out of
  // play, so it never sits beside the next launcher's gold bar; with the badge it stands a row lower.
  const top = !v.portrait
    ? v.top + LEVEL_BAR.topPx.landscape
    : HUD.collection.inPlay
      ? Math.max(pauseRect(v).y + pauseRect(v).h, collectionRect(v).y + collectionRect(v).h) + air
      : hearts.y + hearts.h / 2 - badgeR;
  const centre = (v.left + v.right) / 2;
  const box = { top, h: badgeR * 2 };
  const near = all.filter((r) => overlapsY(r, box.top, box.h));
  const minX = Math.max(
    v.left + air,
    ...near.filter((r) => r.x + r.w / 2 < centre).map((r) => r.x + r.w + air),
  );
  const maxX = Math.min(
    v.right - air,
    ...near.filter((r) => r.x + r.w / 2 >= centre).map((r) => r.x - air),
  );
  const w = Math.min(LEVEL_BAR.w[k], maxX - minX);
  const x = Math.min(maxX - w, Math.max(minX, centre - w / 2));
  const y = top + badgeR;
  const badgeX = x + badgeR;
  const showIcon = w >= LEVEL_BAR.iconFromW;
  const iconX = x + w - LEVEL_BAR.iconR;
  const fillLeft = badgeX + badgeR + 6;
  const fillEnd = showIcon ? iconX - LEVEL_BAR.iconR - 6 : x + w - 8;
  const fillW = Math.max(20, fillEnd - fillLeft);
  const rect = { x, y: top, w, h: badgeR * 2 };
  return { rect, badgeX, badgeR, fillLeft, fillW, iconX, showIcon, y };
}

/** One step of the meter: its centre x and width (all share the bar's y and the segment height). */
export interface SegmentSpan {
  readonly x: number;
  readonly w: number;
}

/** The meter's `LEVEL_BAR.segments` steps, evenly across the fill's span with a gap between each. */
export function segmentSpans(L: LevelBarLayout): SegmentSpan[] {
  const n = LEVEL_BAR.segments;
  const gap = LEVEL_BAR.segGapPx;
  const w = (L.fillW - gap * (n - 1)) / n;
  return Array.from({ length: n }, (_, i) => ({ x: L.fillLeft + w / 2 + i * (w + gap), w }));
}

/** The segments' height: a little under the bar's. */
export function segmentHeight(L: LevelBarLayout): number {
  return Math.round(L.rect.h * 0.52);
}

/** The row's icon radius and gap for this bar (narrower on an upright row). */
export function giftRowSize(L: LevelBarLayout): { r: number; gap: number } {
  return L.showIcon
    ? { r: LEVEL_BAR.rowR, gap: LEVEL_BAR.rowGapPx }
    : { r: LEVEL_BAR.rowRNarrow, gap: LEVEL_BAR.rowGapNarrow };
}

/** The row of powers held, under the bar: icon `i`'s centre of `n`, centred under the steps but kept within the bar's span. */
export function giftRowPoint(L: LevelBarLayout, i: number, n: number): { x: number; y: number } {
  const { r, gap } = giftRowSize(L);
  const step = r * 2 + gap;
  const width = step * (n - 1) + r * 2 + 6;
  const mid = L.fillLeft + L.fillW / 2;
  const left = Math.max(L.rect.x, Math.min(L.rect.x + L.rect.w - width, mid - width / 2));
  return { x: left + r + i * step, y: L.rect.y + L.rect.h + LEVEL_BAR.rowTopPx + r };
}

/** The row of `n` icons as a box (with room for each icon's count plate). */
export function giftRowRect(L: LevelBarLayout, n: number): HudRect {
  const { r } = giftRowSize(L);
  const a = giftRowPoint(L, 0, n);
  const b = giftRowPoint(L, n - 1, n);
  return { x: a.x - r, y: a.y - r, w: b.x - a.x + r * 2 + 6, h: r * 2 + 6 };
}
