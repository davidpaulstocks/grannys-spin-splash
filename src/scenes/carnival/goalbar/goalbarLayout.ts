/** Where the goal bar sits (pure, unit-tested): the top row between the pause button and the hearts. */

import { cageSpot, heartRow, heartsRect, pauseRect, type HudView } from '../hud/hudLayout';
import { CAGE_ASPECT } from '../arc.data';
import { GOALBAR as G } from './goalbar.data';
import { milestones } from './goalbarRules';
import { onebarActive } from './onebarActive';
import { padlocksOn } from '../reward/rewardSwitch';
import { endSpots, type EndSpots } from './barEndRules';
import { slotOf, type Slot } from './onebarRules';

export interface BarLayout {
  /** The face's cage: centre and diameter. */
  readonly face: { x: number; y: number; d: number };
  /** The bar: left edge, width, centre y, thickness. */
  readonly bar: { left: number; w: number; y: number; h: number };
  /** The padlock milestones' centres and their size. */
  readonly locks: { x: number; y: number; px: number }[];
  /** The counter's top-centre, under the bar's middle (on a narrow bar a number on the bar ran over the padlocks). */
  readonly count: { x: number; y: number; px: number };
  /** The prize slot at the right end (the one bar's chest and launcher ring), or null when the second bar is back. */
  readonly slot: Slot | null;
  /** The new win's pictures at the bar's right end (the friend's is `face`), or null with the padlocks. */
  readonly end: EndSpots | null;
  /** The whole thing as a box (for overlap checks). */
  readonly box: { x: number; y: number; w: number; h: number };
}

/** The bar's places in `v`'s top row. */
export function barLayout(v: HudView, slots = 3): BarLayout {
  if (!padlocksOn()) return goalLayout(v, slots);
  const k = v.portrait ? 'portrait' : 'landscape';
  const row = heartRow(v);
  const p = pauseRect(v);
  const hearts = heartsRect(v, slots);
  const d = G.faceD[k];
  const left = p.x + p.w + G.gapPx;
  const slot = onebarActive() ? slotOf(hearts.x, row.top + row.size / 2, v.portrait) : null;
  const right = hearts.x - G.gapPx - (slot?.w ?? 0);
  const total = Math.max(120, Math.min(G.maxW, right - left));
  const y = row.top + row.size / 2;
  const barLeft = left + d * 0.8;
  const w = Math.max(80, total - d * 0.8);
  const h = G.barH[k];
  const px = G.lockPx[k];
  return {
    face: { x: left + d / 2, y, d },
    bar: { left: barLeft, w, y, h },
    locks: milestones().map((m) => ({ x: barLeft + w * m - (m === 1 ? px * 0.3 : 0), y, px })),
    slot,
    end: null,
    count: { x: barLeft + w / 2, y: y + h / 2 + 3, px: G.countPx[k] },
    box: { x: left, y: y - Math.max(d, px) / 2, w: total, h: Math.max(d, px) },
  };
}

/** With no padlocks: the bar runs from the pause button to the villain, his prisoner and his blaster at its end. */
function goalLayout(v: HudView, slots: number): BarLayout {
  const k = v.portrait ? 'portrait' : 'landscape';
  const row = heartRow(v);
  const p = pauseRect(v);
  const left = p.x + p.w + G.gapPx;
  const total = Math.max(120, Math.min(G.maxW, heartsRect(v, slots).x - G.gapPx - left));
  const y = row.top + row.size / 2;
  const d = G.faceD[k];
  const end = endSpots(left + total, y, d);
  const w = Math.max(80, total - end.w);
  const h = G.barH[k];
  // The number keeps clear of the corner cage, which hangs under the bar's left end (upright).
  const cage = cageSpot(v);
  const clear = Math.max(left, cage.x + (cage.h * CAGE_ASPECT) / 2);
  return {
    face: end.friend,
    bar: { left, w, y, h },
    locks: [],
    slot: null,
    end,
    count: {
      x: Math.max(left + w / 2, (clear + left + w) / 2),
      y: y + h / 2 + 3,
      px: G.countPx[k],
    },
    box: { x: left, y: y - d / 2, w: total, h: end.friend.y + end.friend.d / 2 - (y - d / 2) },
  };
}
