/** The longest frame step the game's own clock takes (docs/LOWEND_TIERS_2026-12-30.md): a phone under 20 fps used to run the world at under half speed, which looked stalled. Off with `?tiers=0`. */

import { LAG } from '../r3d/quality/quality.data';
import { tiersOn } from '../r3d/quality/tierNow';

/** One frame's most, in ms: `deltaMs` is clamped to this before the world moves by it. */
export const lagMaxMs = (): number => (tiersOn() ? LAG.maxMs : LAG.oldMs);
