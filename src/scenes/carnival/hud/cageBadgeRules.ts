/** The corner cage's look as a badge (pure). */

import { CAGE_BADGE as B } from './cageBadge.data';

/** The cage's opacity: translucent in its corner, solid once it travels to the middle for the climax (`focusK` 0 to 1). */
export function cageAlpha(focusK: number): number {
  if (!B.on) return 1;
  const k = Math.min(1, Math.max(0, focusK));
  return B.cageAlpha + (1 - B.cageAlpha) * k;
}

/** The corner cage's size against the old one: smaller as a badge. */
export const cornerShrink = (): number => (B.on ? B.shrink : 1);
