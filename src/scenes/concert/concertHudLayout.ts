/**
 * Where the Concert HUD stands (pure, unit-tested): the bank at the top middle with the income
 * rate under it, the cage with its three padlocks and a prize strip at the top left, all inside
 * the top 12% of the screen so the wall and the buy bar keep the rest. The pause button (the
 * gig's own place, top right) is placed by `pausePoint`, not here.
 */

import { CAGE_ASPECT, PADLOCK_ASPECT } from '../show/cageRules';
import {
  HUD_CAGE_MAX_H,
  HUD_CAGE_MIN_H,
  HUD_CHEST_SIZE,
  HUD_EDGE,
  HUD_GAP,
  HUD_HEIGHT_SHARE,
  HUD_PADLOCK_GAP,
  HUD_PADLOCK_H,
  HUD_PRIZE_WIDTH,
  HUD_STACK_GAP,
  HUD_BANK_Y_SHARE,
  HUD_RATE_Y_SHARE,
  HUD_TOP_CLEAR_UPRIGHT,
  HUD_TOP_GAP_SIDEWAYS,
} from './concertHud.data';

/** What the layout needs to know of the screen (the live `view` fits). */
export interface HudView {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  readonly portrait: boolean;
}

/** A box by its top-left corner. */
export interface HudBox {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** A point. */
export interface HudPoint {
  readonly x: number;
  readonly y: number;
}

/** Everything the HUD places. */
export interface ConcertHudLayout {
  /** The lowest y the HUD reaches (12% of the height down). */
  readonly bandBottom: number;
  /** The bank number's centre and the box its text fits. */
  readonly bank: HudPoint;
  readonly bankBox: HudBox;
  /** The income rate's centre, under the bank. */
  readonly rate: HudPoint;
  readonly cage: HudBox;
  /** The three padlocks' centres (left to right) and their height. */
  readonly padlocks: readonly [HudPoint, HudPoint, HudPoint];
  readonly padlockSize: { readonly width: number; readonly height: number };
  /** The prize strip's box, the chest's centre and the number's centre. */
  readonly prizeBox: HudBox;
  readonly chest: HudPoint;
  readonly prizeText: HudPoint;
}

/** The bank's text box, wide enough for a long number at the display size. */
const BANK_BOX_W = 260;
const BANK_BOX_H = 46;

/** The HUD's places for a screen. */
export function concertHudLayout(v: HudView): ConcertHudLayout {
  const height = v.bottom - v.top;
  const bandBottom = v.top + height * HUD_HEIGHT_SHARE;
  const rowTop = v.top + (v.portrait ? HUD_TOP_CLEAR_UPRIGHT : HUD_TOP_GAP_SIDEWAYS);
  const rowH = bandBottom - rowTop;
  const cageH = Math.max(HUD_CAGE_MIN_H, Math.min(HUD_CAGE_MAX_H, rowH - HUD_GAP / 2));
  const cage: HudBox = {
    x: v.left + HUD_EDGE,
    y: rowTop,
    width: cageH * CAGE_ASPECT,
    height: cageH,
  };
  const stripX = cage.x + cage.width + HUD_GAP;
  const padW = HUD_PADLOCK_H * PADLOCK_ASPECT;
  // Upright the padlocks stand over the prize strip; sideways (a low band) the strip follows them in one row.
  const stacked = v.portrait;
  const padY = stacked ? cage.y + HUD_PADLOCK_H / 2 : cage.y + cage.height / 2;
  const padlocks = [0, 1, 2].map((i) => ({
    x: stripX + padW / 2 + i * (padW + HUD_PADLOCK_GAP),
    y: padY,
  })) as unknown as [HudPoint, HudPoint, HudPoint];
  const prizeX = stacked ? stripX : stripX + 3 * padW + 2 * HUD_PADLOCK_GAP + HUD_GAP;
  const prizeY = stacked
    ? Math.max(
        cage.y + cage.height - HUD_CHEST_SIZE / 2,
        padY + HUD_PADLOCK_H / 2 + HUD_STACK_GAP + HUD_CHEST_SIZE / 2,
      )
    : cage.y + cage.height / 2;
  const prizeBox: HudBox = {
    x: prizeX,
    y: prizeY - HUD_CHEST_SIZE / 2,
    width: HUD_PRIZE_WIDTH,
    height: HUD_CHEST_SIZE,
  };
  const centreX = (v.left + v.right) / 2;
  const bank = { x: centreX, y: rowTop + rowH * HUD_BANK_Y_SHARE };
  return {
    bandBottom,
    bank,
    bankBox: {
      x: bank.x - BANK_BOX_W / 2,
      y: bank.y - BANK_BOX_H / 2,
      width: BANK_BOX_W,
      height: BANK_BOX_H,
    },
    rate: { x: centreX, y: rowTop + rowH * HUD_RATE_Y_SHARE },
    cage,
    padlocks,
    padlockSize: { width: padW, height: HUD_PADLOCK_H },
    prizeBox,
    chest: { x: prizeX + HUD_CHEST_SIZE / 2, y: prizeY },
    prizeText: { x: prizeX + HUD_CHEST_SIZE + HUD_GAP + 8, y: prizeY },
  };
}
