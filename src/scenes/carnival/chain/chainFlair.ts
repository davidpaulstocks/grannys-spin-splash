/** The show of a chain link: its word and accent at the chain's marks, and BIGGER SPLASH when the power tier steps up. */

import type { HitCtx } from '../CarnivalHits';
import { chainWord } from '../carnivalRules';
import { powerTier } from '../powerRules';
import { calmNow } from '../calm/calmRules';
import { feelCombo } from '../feel/feelHooks';

/** Link `chain` of the chain was just made. */
export function chainFlair(c: HitCtx, chain: number): void {
  // The calm Garden has its callouts (`moments/`): one voice, not two.
  const word = calmNow() ? null : chainWord(chain);
  if (word) {
    c.hud.shout(word, '#FF6BA8', 700);
    c.audio.accent('combo', Math.min(5, 1 + Math.floor(chain / 6)));
    c.fx.kick();
  }
  feelCombo(chain);
  const prev = powerTier(chain - 1, c.state.runMs);
  const now = powerTier(chain, c.state.runMs);
  if (now > prev && !calmNow()) {
    c.hud.shout('BIGGER SPLASH!', '#4DB3E5', 800);
    c.audio.accent('powerup');
  }
}
