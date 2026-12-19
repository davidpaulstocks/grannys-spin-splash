/**
 * Where the live hand-over's bus strip and its parts stand (pure, unit-tested): a slim ribbon across
 * the top, between Poki's pill at the left and the pause button at the right, so it never covers
 * either, the thumb controls at the bottom or the chairs of the wall.
 */

import { HUD_TOP_CLEAR_UPRIGHT, HUD_TOP_GAP_SIDEWAYS } from '../concertHud.data';
import { concertHudLayout, type HudBox, type HudPoint, type HudView } from '../concertHudLayout';
import { pauseRect } from '../keepOut';
import { pillBox } from '../concertLeaderSpot';
import { STRIP, STRIP_SIZES, type StripSize } from './live.data';

/** Everything the strip places. */
export interface StripLayout {
  readonly plate: HudBox;
  /** The size set in force (upright or sideways). */
  readonly size: StripSize;
  /** The freed bandleader's picture (left end) and the next place's (right end). */
  readonly fromIcon: HudPoint;
  readonly toIcon: HudPoint;
  /** The place's name and its "n / 25" badge: right-aligned at `labelRight`. */
  readonly labelRight: number;
  readonly labelWidth: number;
  readonly nameY: number;
  readonly badgeY: number;
  /** The bus drives between the icons' centres, along y. */
  readonly roadY: number;
  /** The strip's top when slid out (above the screen) and in. */
  readonly hiddenY: number;
}

/** The strip's layout on screen `v`. */
export function stripLayout(v: HudView): StripLayout {
  const size = v.portrait ? STRIP_SIZES.upright : STRIP_SIZES.sideways;
  const pill = pillBox(v);
  const pause = pauseRect(v);
  const x0 = pill.x + pill.width + STRIP.gap;
  // Sideways there is room to keep clear of the coin counter at the top middle; upright the strip crosses it for its 3.5 s.
  const x1 = v.portrait
    ? pause.x - STRIP.gap
    : Math.min(pause.x, concertHudLayout(v).bankBox.x) - STRIP.gap;
  const width = Math.max(0, Math.min(STRIP.maxWidth, x1 - x0));
  const y = v.top + (v.portrait ? HUD_TOP_CLEAR_UPRIGHT : HUD_TOP_GAP_SIDEWAYS);
  const plate: HudBox = { x: x0, y, width, height: size.height };
  const centreY = y + size.height / 2;
  const labelWidth = Math.min(STRIP.labelMax, width * size.labelShare);
  const labelRight = plate.x + width - STRIP.pad;
  return {
    plate,
    size,
    fromIcon: { x: plate.x + STRIP.pad + size.icon / 2, y: centreY },
    toIcon: {
      x: labelRight - labelWidth - STRIP.iconGap - size.icon / 2,
      y: centreY,
    },
    labelRight,
    labelWidth,
    nameY: centreY + size.nameDy,
    badgeY: centreY + size.badgeDy,
    roadY: centreY,
    hiddenY: v.top - size.height - STRIP.rim,
  };
}

/** The dots along the road, `STRIP.dots` of them spread between the icons' centres. */
export function roadDots(layout: StripLayout): readonly HudPoint[] {
  const out: HudPoint[] = [];
  const from = layout.fromIcon.x;
  const to = layout.toIcon.x;
  for (let i = 0; i < STRIP.dots; i++) {
    out.push({ x: from + ((to - from) * (i + 0.5)) / STRIP.dots, y: layout.roadY });
  }
  return out;
}
