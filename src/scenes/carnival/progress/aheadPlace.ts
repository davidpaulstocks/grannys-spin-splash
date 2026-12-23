/**
 * Where the road ahead stands (pure, unit-tested). In the end-of-place moment it takes the room the
 * singer leaves when it flies into the band: upright, beside the launcher the cage gave (or above the
 * card when there is none); sideways, under the map card. In the welcome back it sits under the card.
 */

import { PLAY_LINE_SHARE } from '../playArea';
import { PRIZE_SPOT, type Rect, type WinLayout } from '../win/winLayout';
import { AHEAD, WELCOME } from './progress.data';

export interface AheadView {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
  readonly portrait: boolean;
}

/** The card's rim and outline outside its picture, and the air kept round the road's paper. */
const CARD_EDGE = 17;
const AIR = 12;
const EDGE = 18;
/** The HUD's strip at the top of the view (the coins, hearts and the rail). */
const HUD_STRIP = 70;
/** Sideways, the welcome's road beside the card is at most this wide. */
const SIDE_ROAD_MAX = 560;

/** The road ahead's paper (its middle and outer size) in the end-of-place moment laid out as `l`. */
export function aheadRect(v: AheadView, l: WinLayout, hasPrize: boolean): Rect {
  if (!l.portrait) {
    const h = AHEAD.paperH.landscape;
    return { x: l.card.x, y: l.card.y + l.card.h / 2 + CARD_EDGE + AIR + h / 2, w: l.card.w, h };
  }
  const h = AHEAD.paperH.portrait;
  if (hasPrize) {
    const lo = v.left + EDGE;
    const hi = l.centreX + PRIZE_SPOT.portraitX - PRIZE_SPOT.halfW - AIR;
    return { x: (lo + hi) / 2, y: l.hero.y - l.hero.h / 2, w: hi - lo, h };
  }
  // With nothing held up the card comes down to the middle: the road takes the room above it.
  const top = v.top + 76;
  const bottom = l.cardRestY - l.card.h / 2 - CARD_EDGE - AIR;
  const hh = Math.max(60, Math.min(h, bottom - top));
  return { x: l.centreX, y: (top + bottom) / 2, w: Math.min(v.width - EDGE * 2, 720), h: hh };
}

/** The welcome back's card and road, inside the play area (the launcher below stays in view): stacked upright, side by side sideways. */
export function welcomeRects(v: AheadView): { card: Rect; road: Rect } {
  const cx = v.left + v.width / 2;
  const top = v.top + HUD_STRIP;
  const share = v.portrait ? PLAY_LINE_SHARE.portrait : PLAY_LINE_SHARE.landscape;
  const bottom = v.top + v.height * share - AIR;
  const midY = (top + bottom) / 2;
  if (!v.portrait) {
    const h = Math.min(WELCOME.cardMaxW / 1.6, bottom - top - CARD_EDGE * 2);
    const w = h * 1.6;
    const cardOuter = w + CARD_EDGE * 2 + AIR * 2;
    const roadW = Math.min(SIDE_ROAD_MAX, v.width - EDGE * 2 - cardOuter);
    const left = cx - (cardOuter + roadW) / 2;
    const roadH = AHEAD.paperH.landscape;
    return {
      card: { x: left + CARD_EDGE + w / 2, y: midY, w, h },
      road: { x: left + cardOuter + roadW / 2, y: midY, w: roadW, h: roadH },
    };
  }
  const roadH = AHEAD.paperH.portrait;
  const room = bottom - top - roadH - CARD_EDGE * 2 - AIR;
  const w = Math.min(WELCOME.cardMaxW, v.width * WELCOME.cardShare, room * 1.6);
  const h = w / 1.6;
  const total = h + CARD_EDGE * 2 + AIR + roadH;
  const cardY = midY - total / 2 + CARD_EDGE + h / 2;
  return {
    card: { x: cx, y: cardY, w, h },
    road: {
      x: cx,
      y: cardY + h / 2 + CARD_EDGE + AIR + roadH / 2,
      w: v.width - EDGE * 2,
      h: roadH,
    },
  };
}
