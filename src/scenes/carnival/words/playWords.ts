/**
 * Which words the big banner may show in play (the one gate, asked by `CarnivalHud.shout`): with the new
 * win and wheel on, only the allow-list of `reward/reward.data.ts` and the banner of a boss who is no
 * villain; with it off, what Carnival Simple kept. The calm Garden's quiet words stay quiet either way.
 */

import { CALM_QUIET } from '../calm/calm.data';
import { calmNow } from '../calm/calmRules';
import { bannerAllowedInPlay } from '../reward/rewardRules';
import { rewardOn } from '../reward/rewardSwitch';
import { keepBanner } from '../verb/simpleRules';

/** The banner of a world whose boss is no villain (a villain has his name plate instead). */
export const BOSS_WORD = 'BOSS!';

export function mayShout(text: string, simple: boolean): boolean {
  const allowed = rewardOn() ? bannerAllowedInPlay(text, BOSS_WORD) : !simple || keepBanner(text);
  return allowed && !(calmNow() && CALM_QUIET.includes(text));
}
