/** The mercy rules (pure, unit-tested): see mercy.data.ts for why they exist. */

import {
  FIRST_PLACE_FORGIVE,
  FIRST_PLACE_THIRD_FORGIVE,
  FORGIVE_AFTER_MS,
  FORGIVE_MAX_SHARE,
  HIT_RISE_SHARE,
  MERCY_GRACE_MS,
  MERCY_MAX,
  MERCY_PLACES,
  MERCY_RAMP_MS,
  MERCY_SOFT_MAX,
  MERCY_SOFT_PLACES,
  NEW_PLACE_FIRST_EXTRA_FORGIVE,
  NEW_PLACE_FIRST_EXTRA_UNTIL,
  NEW_PLACE_HOLD_S,
  NEW_PLACE_RAMP_SHARE,
  NUDGE_AFTER_MS,
  NUDGE_PRICE_SHARE,
  PIP_MAX,
  SUSTAIN_MS,
  THIRD_PADLOCK,
} from './mercy.data';

/** A smooth 0 to 1 curve, flat at both ends. */
function smooth(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
}

/** True when `placeIndex` (0 is the Garden) is covered by mercy. */
export function mercyApplies(placeIndex: number): boolean {
  return placeIndex >= 0 && placeIndex < MERCY_SOFT_PLACES;
}

/** The pay ceiling in `placeIndex`: full for places 1 to 5, softer for 6 to 10. */
export function mercyMax(placeIndex: number): number {
  return placeIndex < MERCY_PLACES ? MERCY_MAX : MERCY_SOFT_MAX;
}

/**
 * What the band's pay is multiplied by when `sinceMs` of play have passed since the last purchase:
 * 1 for `MERCY_GRACE_MS`, then smoothly up to `MERCY_MAX`; always 1 past the first places.
 */
export function mercyMultiplier(sinceMs: number, placeIndex: number): number {
  if (!mercyApplies(placeIndex)) return 1;
  const t = (sinceMs - MERCY_GRACE_MS) / MERCY_RAMP_MS;
  return 1 + (mercyMax(placeIndex) - 1) * smooth(t);
}

/**
 * Where the mercy clock starts when a place opens: the Garden's at 0, places 2 to 10 already half
 * way up the ramp (a x1.5 pay in places 2 to 5, x1.25 in 6 to 10, from the first second), later places at 0.
 */
export function mercyStartMs(placeIndex: number): number {
  if (placeIndex < 1 || !mercyApplies(placeIndex)) return 0;
  return MERCY_GRACE_MS + MERCY_RAMP_MS * NEW_PLACE_RAMP_SHARE;
}

/**
 * The coins a new place opens with when the bank cannot buy its first empty chair (`price`): the
 * difference, for places 2 to 5, so nobody opens a new place staring at a target they cannot take.
 * 0 elsewhere, when the band is whole (price 0) or when the bank already covers it.
 */
export function placeStartGift(placeIndex: number, coins: number, price: number): number {
  if (placeIndex < 1 || !mercyApplies(placeIndex) || price <= 0) return 0;
  return Math.max(0, price - coins);
}

/**
 * How many missing musicians a waiting padlock forgives in `placeIndex`: the Garden's baseline,
 * plus one for each wait in `FORGIVE_AFTER_MS` that has passed, never above `FORGIVE_MAX_SHARE` of
 * the seated band and never so many that nobody must play.
 */
export function padlockForgive(
  placeIndex: number,
  seated: number,
  waitingMs: number,
  padlockIndex = 0,
): number {
  if (!mercyApplies(placeIndex) || seated < 2) return 0;
  const first = padlockIndex === THIRD_PADLOCK ? FIRST_PLACE_THIRD_FORGIVE : FIRST_PLACE_FORGIVE;
  // The Garden's baseline; every padlock of places 2 to 10 forgives one musician from the start, so a newcomer never has to hold the whole band.
  const extra =
    padlockIndex === 0 && placeIndex >= 1 && placeIndex < NEW_PLACE_FIRST_EXTRA_UNTIL
      ? NEW_PLACE_FIRST_EXTRA_FORGIVE
      : 0;
  const base = placeIndex === 0 ? first : FIRST_PLACE_FORGIVE + extra;
  const widened = FORGIVE_AFTER_MS.filter((t) => waitingMs >= t).length;
  const cap = Math.min(seated - 1, Math.floor(seated * FORGIVE_MAX_SHARE));
  return Math.max(0, Math.min(cap, base + widened));
}

/** True when the player holds enough for the chair to be nearly, or fully, theirs. */
export function nearlyAffordable(coins: number, price: number): boolean {
  return price > 0 && coins >= price * NUDGE_PRICE_SHARE;
}

/**
 * Milliseconds the chair has been nudged for, or null: `heldMs` is how long the bank has held
 * `NUDGE_PRICE_SHARE` of the price without a purchase.
 */
export function nudgedFor(heldMs: number): number | null {
  return heldMs >= NUDGE_AFTER_MS ? heldMs - NUDGE_AFTER_MS : null;
}

/** How many pips the padlock's charge arc shows for a band of `seated`. */
export function pipCount(seated: number): number {
  return Math.min(PIP_MAX, Math.max(0, Math.floor(seated)));
}

/** True when an instrument's speed share went up by enough since the last frame to be a hit. */
export function isHitRise(before: number, after: number): boolean {
  return after - before > HIT_RISE_SHARE;
}

/** Where pip `i` of `n` sits on the arc above a padlock: offsets from its centre. */
export function pipOffset(
  i: number,
  n: number,
  arcRadius: number,
  span: number,
): { readonly x: number; readonly y: number } {
  const t = n <= 1 ? 0.5 : i / (n - 1);
  const angle = -Math.PI / 2 - span / 2 + span * t;
  return { x: Math.cos(angle) * arcRadius, y: Math.sin(angle) * arcRadius };
}

/**
 * Seconds a model player needs to hold the whole seated band at full speed for a padlock when the
 * unaided figure is `baseS`: with mercy a waiting padlock forgives its first extra musician after
 * the first wait (`FORGIVE_AFTER_MS[0]`), after which the player needs `catchS` more.
 */
export function achieveWithMercy(
  baseS: number,
  placeIndex: number,
  catchS: number,
  padlockIndex = 0,
  thirdS = Infinity,
): number {
  if (!mercyApplies(placeIndex)) return baseS;
  const wide = Math.min(baseS, (FORGIVE_AFTER_MS[0] ?? 0) / 1000 + catchS);
  // A new place's padlocks forgive one musician from the start (padlockForgive): the newcomer holds one fewer.
  if (placeIndex > 0)
    return Math.min(
      wide,
      NEW_PLACE_HOLD_S[Math.min(padlockIndex, NEW_PLACE_HOLD_S.length - 1)] ?? wide,
    );
  return placeIndex === 0 && padlockIndex === THIRD_PADLOCK ? Math.min(wide, thirdS) : wide;
}

/**
 * How long (ms) at least `needed` musicians have been playing without a break: grows by `dtMs`
 * while `playing >= needed`, and starts over the moment fewer play.
 */
export function sustainTick(heldMs: number, playing: number, needed: number, dtMs: number): number {
  return playing >= needed && needed > 0 ? heldMs + dtMs : 0;
}

/** True once the band has been playing long enough (`SUSTAIN_MS`) for the waiting padlock to break. */
export function sustainDone(heldMs: number): boolean {
  return heldMs >= SUSTAIN_MS;
}

/**
 * The padlock ring's fill, 0 to 1: the mean of the `needed` fastest instruments' speed shares
 * (each capped at 1), so it climbs smoothly as the band speeds up and is full when enough play.
 */
export function chargeShare(speeds: readonly number[], needed: number): number {
  if (needed <= 0 || speeds.length === 0) return 0;
  const top = [...speeds].sort((a, b) => b - a).slice(0, needed);
  const sum = top.reduce((a, s) => a + Math.min(1, Math.max(0, s)), 0);
  return Math.min(1, sum / needed);
}

/** A baked ring fill step 0 to `steps` for a share 0 to 1. */
export function ringStep(share: number, steps: number): number {
  return Math.min(steps, Math.max(0, Math.floor(share * steps + 1e-6)));
}

/** How many more instruments reached FULL since last frame (the charge ding's trigger): 0 when it fell. */
export function newlyFull(before: number, now: number): number {
  return Math.max(0, now - before);
}
