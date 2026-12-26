/**
 * THE LIVE BOSS ENTRANCE (playtest 26a, 2026-12-26: five of eleven phone players left within seconds of a
 * boss starting; the HUD vanished, the edge pulsed orange and the sling had nothing to shoot). With it on
 * the HUD (hearts, coins, the next launcher, the level bar) stays through the entrance and the fight (the
 * boss bar moves under it), the boss can be hurt from `hittableMs` after he starts to drop, a few cheer
 * balloons float up round him so the first throws always pop something, and his arrival glows gold.
 * Every number lives here; `BOSS_LIVE_ENTRY_ON = false` restores the old entrance.
 */

export const BOSS_LIVE_ENTRY_ON = true;

export const BOSS_ENTRY = {
  /** Ms into the entrance (of `BOSS_INTRO_MS`, 1,800) from which hits count. */
  hittableMs: 900,
  /** The cheer balloons: which creature, how many (light mode fewer), and how slowly they move. */
  balloonDef: 'balloons',
  balloons: 4,
  balloonsLight: 3,
  balloonSpeed: 0.55,
  /** Their spread across the boss (shares of his size, either side) and their height under his rest spot (shares of his size). */
  balloonSpread: 0.45,
  balloonBelow: 0.55,
  /** Kept this far inside the field's sides, px. */
  balloonEdgePx: 50,
} as const;
