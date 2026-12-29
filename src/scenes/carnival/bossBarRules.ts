/**
 * Where the one boss bar sits (pure): name above a chunky bar, clear of the boss's face. Sideways it is
 * centred near the top; upright it sits beside the caged singer under the hearts, in the next launcher's
 * place (the launcher steps aside while a villain is out: `hud/hudLayout.ts`).
 */

import { HUD } from './hud/hud.data';
import { hudLean } from './hud/hudLeanState';
import { SLIM_BOSS } from './hud/hudSize';
import { BOSS_LIVE_ENTRY_ON } from './bossentry/bossEntry.data';

/** Bar height in px: chunky enough to read at a glance on a phone. */
export const BOSS_BAR_H = 30;
/** Widest the bar gets, px. */
export const BOSS_BAR_MAX_W = 560;
/** The bar keeps this far from each side, px. */
export const BOSS_BAR_SIDE_PX = 60;
/** Gap between the bar's rim and the name above it, px. */
export const BOSS_NAME_GAP_PX = 6;
/** Distance from the view's top to the bar's centre (sideways): under the name, clear of the hearts at the top right. */
export const BOSS_BAR_TOP_PX = 128;
/** Outline around the bar, px each side. */
export const BOSS_BAR_RIM_PX = 5;
/** The outline of the name, px: thick, so it reads over a fence, a sky or a tree. */
export const BOSS_NAME_STROKE_PX = 10;
/** Upright, the full HUD's bar starts this much further right, so the villain's chest over its end is clear of the padlock row. */
const CHEST_CLEAR_PX = 22;
/** Height the name text takes, px (displayM). */
export const BOSS_NAME_H = 38;
/** Widest the name is drawn, px: a longer one is shrunk to fit (`CarnivalHud`). */
export const BOSS_NAME_MAX_W = 360;

export interface BossBarLayout {
  readonly cx: number;
  readonly width: number;
  readonly barY: number;
  readonly nameY: number;
  /** Top of the name text, its middle (x), its height and the widest it is drawn. */
  readonly nameTop: number;
  readonly nameX: number;
  readonly nameH: number;
  readonly nameMaxW: number;
  /** Bottom of the bar's rim. */
  readonly rimBottom: number;
}

/** Upright: from the view's top to the bar's centre, under the hearts' row and the name. */
const PORTRAIT_BAR_TOP_PX =
  HUD.topPx.portrait +
  HUD.hearts.sizePx.portrait +
  HUD.bossGapPx +
  BOSS_NAME_H +
  BOSS_NAME_GAP_PX +
  BOSS_BAR_RIM_PX +
  BOSS_BAR_H / 2;

/**
 * With the live entrance the HUD stays while a villain is out (`bossentry/`): upright the bar stands under
 * the next launcher and the money row, sideways under the level bar, so nothing has to step aside.
 */
const LIVE_SHIFT_PX = BOSS_LIVE_ENTRY_ON
  ? {
      portrait:
        HUD.launcher.belowHeartsPx +
        HUD.launcher.ringR.portrait * 2 +
        HUD.purse.abovePx +
        HUD.purse.h,
      landscape: 24,
    }
  : { portrait: 0, landscape: 0 };

/** The lean HUD's bar: one slim line (upright under the cage and the launcher, sideways level with the hearts), its name small over or under it. */
function slimBar(left: number, right: number, top: number, portrait: boolean): BossBarLayout {
  const k = portrait ? 'portrait' : 'landscape';
  const spanLeft = portrait ? left + HUD.sidePx + SLIM_BOSS.chestPx : left;
  const spanRight = portrait ? right - HUD.sidePx : right;
  const cx = (spanLeft + spanRight) / 2;
  const barY = top + SLIM_BOSS.barTop[k];
  const nameY = top + SLIM_BOSS.nameTop[k];
  return {
    cx,
    width: portrait ? spanRight - spanLeft : Math.min(BOSS_BAR_MAX_W, spanRight - spanLeft),
    barY,
    nameY,
    nameTop: nameY - SLIM_BOSS.nameH / 2,
    nameX: portrait ? left + SLIM_BOSS.nameX : cx,
    nameH: SLIM_BOSS.nameH,
    nameMaxW: SLIM_BOSS.nameMaxW[k],
    rimBottom: barY + BOSS_BAR_H / 2 + BOSS_BAR_RIM_PX,
  };
}

/** The bar's place for a view spanning `left`..`right` from `top` (`portrait`: an upright screen). */
export function bossBarLayout(
  left: number,
  right: number,
  top: number,
  portrait = false,
): BossBarLayout {
  if (hudLean()) return slimBar(left, right, top, portrait);
  // Upright the bar keeps right of the cage's column; sideways it is centred.
  const spanLeft = portrait
    ? left + HUD.sidePx + HUD.cage.columnPx + HUD.bossGapPx + CHEST_CLEAR_PX
    : left;
  const spanRight = portrait ? right - HUD.sidePx : right;
  const side = portrait ? 0 : BOSS_BAR_SIDE_PX;
  const width = Math.min(BOSS_BAR_MAX_W, spanRight - spanLeft - side * 2);
  const barY =
    top +
    (portrait
      ? PORTRAIT_BAR_TOP_PX + LIVE_SHIFT_PX.portrait
      : BOSS_BAR_TOP_PX + LIVE_SHIFT_PX.landscape);
  const nameY = barY - BOSS_BAR_H / 2 - BOSS_BAR_RIM_PX - BOSS_NAME_GAP_PX - BOSS_NAME_H / 2;
  return {
    cx: (spanLeft + spanRight) / 2,
    width,
    barY,
    nameY,
    nameTop: nameY - BOSS_NAME_H / 2,
    nameX: (spanLeft + spanRight) / 2,
    nameH: BOSS_NAME_H,
    nameMaxW: Math.min(BOSS_NAME_MAX_W, width),
    rimBottom: barY + BOSS_BAR_H / 2 + BOSS_BAR_RIM_PX,
  };
}

/** Share of a boss's size that reaches above its centre (hat and all). */
export const BOSS_HEAD_SHARE = 0.46;
/** Air kept between the bar's rim and the boss's head, px. */
export const BOSS_HEAD_GAP_PX = 10;

/** The highest a boss's centre may sit so its head stays below the bar (the bar is the only thing over the top). */
export function bossMinCentreY(top: number, size: number, portrait = false): number {
  return (
    bossBarLayout(0, 1000, top, portrait).rimBottom + BOSS_HEAD_GAP_PX + size * BOSS_HEAD_SHARE
  );
}

/**
 * Every hit shows on the bar (Poki phone playtest, 2026-12-23: the bar "barely moving" read as no
 * progress): the health a hit takes away stays as a gold chunk for `holdMs`, then drains away at
 * `drainPerS` (shares of the bar a second), and the bar gives a small pop of `pop` of its height.
 */
export const BOSS_TRAIL = { holdMs: 450, drainPerS: 0.8, pop: 0.5, popMs: 260 } as const;

/** The bar is cut into this many chunks by thin notches, so each hit is seen to take a piece (PFT pass plan, bet A). */
export const BOSS_BAR_NOTCHES = 12;

/** The notches' x positions as shares of the bar (the ends are the rim, so none there). */
export function notchShares(n = BOSS_BAR_NOTCHES): number[] {
  return Array.from({ length: Math.max(0, n - 1) }, (_, i) => (i + 1) / n);
}

/** The chunk's state: where it reaches (a share of the bar), how long it still holds, the last health seen and the pop left (0 to 1). */
export interface BossTrail {
  readonly share: number;
  readonly holdMs: number;
  readonly last: number;
  readonly pop: number;
}

export const NO_TRAIL: BossTrail = { share: -1, holdMs: 0, last: -1, pop: 0 };

/** The chunk `dtMs` later with the health at `health` (0 to 1): a drop holds it where the health was, then it drains down to the health. */
export function trailStep(t: BossTrail, health: number, dtMs: number): BossTrail {
  const h = Math.max(0, Math.min(1, health));
  const pop = Math.max(0, t.pop - dtMs / BOSS_TRAIL.popMs);
  if (t.last < 0 || h >= t.share) return { share: h, holdMs: 0, last: h, pop };
  if (h < t.last - 1e-6) return { share: t.share, holdMs: BOSS_TRAIL.holdMs, last: h, pop: 1 };
  if (t.holdMs > 0) return { ...t, holdMs: Math.max(0, t.holdMs - dtMs), last: h, pop };
  return {
    share: Math.max(h, t.share - (BOSS_TRAIL.drainPerS * dtMs) / 1000),
    holdMs: 0,
    last: h,
    pop,
  };
}
