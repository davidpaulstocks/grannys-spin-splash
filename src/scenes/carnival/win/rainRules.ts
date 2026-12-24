/** The win rain's numbers and its one pure rule (unit-tested). */

/** Coins in the pool, and how many fall each second while it rains. */
export const RAIN_CAP = 14;
export const RAIN_PER_S = 5;
/** The rain begins and ends this long after the moment starts, ms. */
export const RAIN_FROM_MS = 300;
export const RAIN_UNTIL_MS = 2600;
/** Fall speed, px/s, and the size of a coin on screen, px. */
export const RAIN_FALL_PX_S = [260, 420] as const;
export const RAIN_SIZE_PX = 46;
/** The baked coin's diameter in logical px (`carnivalArt`: radius 15 plus a 3 px rim). */
export const COIN_TEXTURE_PX = 36;
/** A press within this far of a coin's centre pops it, px (a thumb is bigger than a coin). */
export const RAIN_GRAB_PX = 64;

/** The index of the nearest coin within `grab` of (x, y), or -1 (pure, unit-tested). */
export function nearestCoin(
  coins: readonly { readonly x: number; readonly y: number; readonly live: boolean }[],
  x: number,
  y: number,
  grab = RAIN_GRAB_PX,
): number {
  let best = -1;
  let bestD = grab;
  coins.forEach((c, i) => {
    if (!c.live) return;
    const d = Math.hypot(c.x - x, c.y - y);
    if (d <= bestD) {
      bestD = d;
      best = i;
    }
  });
  return best;
}

