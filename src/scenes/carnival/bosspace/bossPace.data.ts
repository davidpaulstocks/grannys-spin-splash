/**
 * The first bosses fall in 20 to 30 s of reasonable play (playtest of build 25f: one player fought the
 * Garden's scarecrow 45 s without a kill with three hearts left; Poki's funnel had only 73% of boss starts
 * complete). On top of the rubber band (`bosses/rubberBand.data.ts`), in the first worlds:
 *  - every landed hit does `1 / hpScale` of its damage, as if he had that share of his hit points (the
 *    rubber band's floor counts hits against his whole health, so a smaller health alone would change
 *    nothing for a floor-bound player);
 *  - his weak point is drawn and counted this much bigger (`weakScale`), so more throws are bullseyes;
 *  - a HIT WINDOW: when the player has landed fewer than `fewHits` in the last `lookbackMs`, he holds
 *    nearly still (`moveScale`), his weak point swells (`weakMul`) and every hit counts `damageMul` for
 *    `openMs`, at most one window each `everyMs`. A gold ring round him marks it.
 * `BOSS_PACE_ON = false` gives the fight as it was.
 */

export const BOSS_PACE_ON = true;

import { GARDEN_BALANCE_ON } from '../waves/swarm.data';

export const BOSS_PACE = {
  /** By world number, 1-based (the Garden, the Kitchen); later worlds are unchanged. */
  // The Garden's was 0.7 before GARDEN BALANCE 2026-12-29.
  hpScale: [GARDEN_BALANCE_ON ? 0.85 : 0.7, 0.85] as readonly number[],
  weakScale: [1.4, 1.25] as readonly number[],
  window: {
    /** Not before this far into the fight, ms (the first throws are the player's own). */
    firstAtMs: 6000,
    lookbackMs: 15000,
    fewHits: 3,
    everyMs: 6000,
    openMs: 2500,
    moveScale: 0.2,
    weakMul: 1.5,
    damageMul: 1.5,
  },
} as const;
