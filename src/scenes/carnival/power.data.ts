/** The felt power ramp and the quiet aim assist (owner: powerful and good at this from the first squirt). */

/** Chain lengths where the stream grows a tier. */
export const POWER_CHAIN_TIERS: readonly number[] = [4, 10, 18];
/** Time alone lifts the stream to tier 1 after this long, ms, so a slow starter still feels it grow. */
export const POWER_TIME_TIER_MS = 9000;
/** Per tier: bolt size scale, bolts a bolt can pass through, whether a hit ricochets on, interval scale. */
export const POWER_TIERS: readonly {
  readonly size: number;
  readonly pierce: number;
  readonly ricochet: boolean;
  readonly interval: number;
}[] = [
  { size: 1, pierce: 0, ricochet: false, interval: 1 },
  { size: 1.5, pierce: 0, ricochet: false, interval: 0.9 },
  { size: 1.9, pierce: 2, ricochet: false, interval: 0.8 },
  { size: 2.3, pierce: 3, ricochet: true, interval: 0.7 },
];

/** Assist: full strength for this long, then easing to the floor over the next period, ms. */
export const ASSIST_FULL_MS = 20000;
export const ASSIST_EASE_MS = 40000;
export const ASSIST_FLOOR = 0.35;
/** How far (px past a target's edge) a near-miss is pulled in: base plus a strong-assist bonus. */
export const ASSIST_BASE_PX = 90;
export const ASSIST_BONUS_PX = 150;
export const ASSIST_TOUCH_SCALE = 1.3;
/** How hard a pulled shot snaps onto the centre at full strength. */
export const ASSIST_PULL = 0.8;
/** Bolts curve toward a target near their path: radians per second at full strength. */
export const HOMING_TURN_PER_S = 5;
/** Slow-mo kiss on a perfect kill. */
export const SLOWMO_SCALE = 0.3;
export const SLOWMO_MS = 150;
/** Ricochet: the next target must be within this far, px. */
export const RICOCHET_RANGE = 520;
