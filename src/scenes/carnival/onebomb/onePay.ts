/** What a hit pays where a throw is one bomb: the blaster's own bonus, and the golden frenzy's and a gift's in place of their blasts. */

import { view } from '../../../utils/view';
import type { CarnivalFire } from '../CarnivalFire';
import type { CarnivalHits } from '../CarnivalHits';
import { activeGolden } from '../golden/attachGolden';
import { ONE } from './onebomb.data';
import { oneBombNow } from './onebombRules';

let gift = false;
/** A gift's blast, where nothing blasts: the next hit pays for it. */
export function giveGift(): void {
  gift = true;
}

export function onePay(p: { fire(): CarnivalFire; hits(): CarnivalHits }, run: () => void): void {
  if (!oneBombNow()) return run();
  const hits = p.hits();
  const was = hits.payScale;
  const frenzy = activeGolden()?.frenzy.active ? ONE.frenzyPay : 1;
  const base = ONE.pay[view.portrait ? 'upright' : 'sideways'];
  const own = p.fire().launcher.hitPay ?? 1;
  hits.payScale = was * base * own * frenzy * (gift ? ONE.giftPay : 1);
  gift = false;
  try {
    run();
  } finally {
    hits.payScale = was;
  }
}
