/** Where the level bar sits (pure, unit-tested): top centre, clear of the pause button, the Line-Up badge, the cage and the hearts. */

import {
  collectionRect,
  heartsRect,
  hudRects,
  pauseRect,
  type HudRect,
  type HudView,
} from '../hud/hudLayout';
import { LEVEL_BAR } from './level.data';

/** The bar's parts, logical px: the whole box, the level badge's centre and radius, the fill's span and the icon's centre. */
export interface LevelBarLayout {
  readonly rect: HudRect;
  readonly badgeX: number;
  readonly badgeR: number;
  readonly fillLeft: number;
  readonly fillW: number;
  readonly iconX: number;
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
  const badgeR = h / 2 + 6;
  const others = hudRects(v, slots).filter((r) => r.name !== 'hearts');
  const hearts = heartsRect(v, slots);
  const all = [...others.map((r) => r.rect), hearts];
  const top = v.portrait
    ? Math.max(pauseRect(v).y + pauseRect(v).h, collectionRect(v).y + collectionRect(v).h) + air
    : v.top + LEVEL_BAR.topPx.landscape;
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
  const iconX = x + w - LEVEL_BAR.iconR;
  const fillLeft = badgeX + badgeR - 4;
  const fillW = Math.max(20, iconX - LEVEL_BAR.iconR - 4 - fillLeft);
  return { rect: { x, y: top, w, h: badgeR * 2 }, badgeX, badgeR, fillLeft, fillW, iconX, y };
}
