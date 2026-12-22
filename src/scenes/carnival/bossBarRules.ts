/** Where the one boss bar sits (pure): name above a chunky bar, under the coin counter, clear of the boss's face. */

/** Bar height in px: chunky enough to read at a glance on a phone. */
export const BOSS_BAR_H = 30;
/** Widest the bar gets, px. */
export const BOSS_BAR_MAX_W = 560;
/** The bar keeps this far from each side, px. */
export const BOSS_BAR_SIDE_PX = 60;
/** Gap between the bar's rim and the name above it, px. */
export const BOSS_NAME_GAP_PX = 6;
/** Distance from the view's top to the bar's centre: under the coin counter (which ends near 52 px) and the name. */
export const BOSS_BAR_TOP_PX = 128;
/** Outline around the bar, px each side. */
export const BOSS_BAR_RIM_PX = 5;
/** Height the name text takes, px (displayM). */
export const BOSS_NAME_H = 38;

export interface BossBarLayout {
  readonly cx: number;
  readonly width: number;
  readonly barY: number;
  readonly nameY: number;
  /** Top of the name text. */
  readonly nameTop: number;
  /** Bottom of the bar's rim. */
  readonly rimBottom: number;
}

/** The bar's place for a view spanning `left`..`right` from `top`. */
export function bossBarLayout(left: number, right: number, top: number): BossBarLayout {
  const width = Math.min(BOSS_BAR_MAX_W, right - left - BOSS_BAR_SIDE_PX * 2);
  const barY = top + BOSS_BAR_TOP_PX;
  const nameY = barY - BOSS_BAR_H / 2 - BOSS_BAR_RIM_PX - BOSS_NAME_GAP_PX - BOSS_NAME_H / 2;
  return {
    cx: (left + right) / 2,
    width,
    barY,
    nameY,
    nameTop: nameY - BOSS_NAME_H / 2,
    rimBottom: barY + BOSS_BAR_H / 2 + BOSS_BAR_RIM_PX,
  };
}

/** Share of a boss's size that reaches above its centre (hat and all). */
export const BOSS_HEAD_SHARE = 0.46;
/** Air kept between the bar's rim and the boss's head, px. */
export const BOSS_HEAD_GAP_PX = 10;

/** The highest a boss's centre may sit so its head stays below the bar (the bar is the only thing over the top). */
export function bossMinCentreY(top: number, size: number): number {
  return bossBarLayout(0, 1, top).rimBottom + BOSS_HEAD_GAP_PX + size * BOSS_HEAD_SHARE;
}
