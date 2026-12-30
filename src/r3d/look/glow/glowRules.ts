/** Which pictures carry a glow and how bright (pure, unit-tested). */

import { GLOW } from './glow.data';

/** Whether a picture (by depth and texture key) is a flying coin, bar or bag that wears a gold light. */
export function glowsAsCoin(depth: number, key: string): boolean {
  if (depth < GLOW.coin.depthFrom || depth > GLOW.coin.depthTo) return false;
  return GLOW.coin.keys.some((k) => key.startsWith(k));
}

/** The light's size (a sprite scale) for a picture of display width `w`. */
export const coinLightScale = (w: number): number => (w * GLOW.coin.wide) / GLOW.texPx;

/** How many lights a device gets. */
export const coinLightCap = (low: boolean): number => (low ? GLOW.coin.capLow : GLOW.coin.cap);
