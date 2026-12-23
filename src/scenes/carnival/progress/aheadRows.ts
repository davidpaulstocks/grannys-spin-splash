/**
 * The road ahead's plan (pure, unit-tested): where its badges, its bus lane and every place of the
 * journey stand on its paper. Sideways it is one row: the badges take most of the road and every
 * other place is a dot. Upright, where the strip is narrow, it is two rows: three big badges (the
 * place won, the lane, the next two) over the whole journey as a row of dots, so the faces are big
 * enough to read on a phone and the "how far" is a bar of its own.
 */

import { AHEAD } from './progress.data';
import { JOURNEY, aheadLayout } from './progressRules';

export interface RoadPlan {
  readonly twoRows: boolean;
  /** The places shown as badges, left to right, and their x. */
  readonly badges: readonly { readonly index: number; readonly x: number }[];
  readonly d: number;
  /** The bus's lane between the place `at` and the next (equal at the journey's end). */
  readonly laneFrom: number;
  readonly laneTo: number;
  /** Every place's x on the row of dots (one row: the badges' places too, hidden under them). */
  readonly dotX: readonly number[];
  /** The badges' row and the dots' row (the same row when there is one). */
  readonly rowY: number;
  readonly dotY: number;
}

/** Badges in the upright plan: the place won and the two after it. */
const TWO_ROW_AHEAD = 2;
/** Upright, the dots' row sits this far above the paper's lower edge, and the badges' row is centred in what is above it. */
const DOT_ROW_FROM_BOTTOM = 30;
const TAG_ROOM = 0.42;

/**
 * The plan for a strip whose inner width is `w` (from 0), whose middle is at `y` and whose paper is
 * `h` tall, for the bus setting off from place `at`.
 */
export function roadPlan(
  w: number,
  y: number,
  h: number,
  at: number,
  badgeMax: number,
  twoRows: boolean,
  total: number = JOURNEY,
): RoadPlan {
  if (!twoRows) {
    const l = aheadLayout(w, at, Math.min(badgeMax, h * 0.62), total);
    const badges: { index: number; x: number }[] = [];
    for (let i = l.first; i <= l.last; i++) badges.push({ index: i, x: l.xs[i] ?? 0 });
    const rowY = y + h * 0.08;
    return {
      twoRows,
      badges,
      d: l.badgeD,
      laneFrom: l.laneFrom,
      laneTo: l.laneTo,
      dotX: l.xs,
      rowY,
      dotY: rowY,
    };
  }
  const a = Math.min(total - 1, Math.max(0, Math.floor(at)));
  const last = Math.min(total - 1, a + TWO_ROW_AHEAD);
  const first = Math.max(0, last - TWO_ROW_AHEAD);
  const n = last - first + 1;
  const laneW = a + 1 <= last ? AHEAD.lane : 0;
  const top = y - h / 2 + AHEAD.pad;
  const dotY = y + h / 2 - DOT_ROW_FROM_BOTTOM;
  // The badge's own height plus the launcher's tag above it must fit between the paper's top and the dots.
  const fitH = (dotY - 18 - top) / (1 + TAG_ROOM * 1.6);
  const big = Math.min((w - laneW) / n, badgeMax * 1.2);
  const d = Math.max(16, Math.min(badgeMax, big * 0.88, fitH));
  let x = (w - (n * big + laneW)) / 2;
  const badges: { index: number; x: number }[] = [];
  let laneFrom = 0;
  for (let i = first; i <= last; i++) {
    badges.push({ index: i, x: x + big / 2 });
    x += big;
    if (i === a) {
      laneFrom = x;
      x += laneW;
    }
  }
  if (a >= last) laneFrom = x;
  const pitch = w / total;
  const dotX = Array.from({ length: total }, (_, i) => pitch * (i + 0.5));
  const rowY = dotY - 18 - d / 2;
  return { twoRows, badges, d, laneFrom, laneTo: laneFrom + laneW, dotX, rowY, dotY };
}
