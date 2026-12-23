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

/**
 * Every hit shows on the bar (Poki phone playtest, 2026-12-23: the bar "barely moving" read as no
 * progress): the health a hit takes away stays as a gold chunk for `holdMs`, then drains away at
 * `drainPerS` (shares of the bar a second), and the bar gives a small pop of `pop` of its height.
 */
export const BOSS_TRAIL = { holdMs: 320, drainPerS: 0.8, pop: 0.35, popMs: 220 } as const;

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
