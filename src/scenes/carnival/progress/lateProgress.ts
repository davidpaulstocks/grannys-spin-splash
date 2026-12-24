/**
 * The progress and rewards layer (docs/CARNIVAL_PROGRESS_REWARDS_STRATEGY.md R1 to R3), built by the
 * Carnival's late chunk (`late/lateCarnival.ts`) so none of it is in the start-up download: the stickers,
 * the villain's hoard, and what the map card gains at a win. If the chunk never arrives the game plays
 * as before (the shop pays the villain in one burst, the card is plain). `?arm=progress:off` leaves it out.
 * The big buy button (`shop/cta/`, its own arm `buycta`) is built here too: it ducks under the stickers.
 */

import { setDebugHook } from '../../../utils/debugHook';
import type { ExtrasHost } from '../CarnivalExtras';
import type { LauncherPrize } from '../prize/LauncherPrize';
import type { LauncherShop } from '../shop/LauncherShop';
import { cardSeam } from '../win/cardSeam';
import { buildBuyCta } from '../shop/cta/buildBuyCta';
import { buildCardDecor } from './card/CardDecor';
import { Hoard } from './hoard/Hoard';
import { Payout } from '../payout/Payout';
import { progressOn } from './progressArm';
import { Stickers } from './stickers/Stickers';
import { toastIds } from './stickers/toastPool';

/** Builds the layer on `h`'s scene; returns its clean-up (nothing when the arm is off). */
export function buildProgress(
  h: ExtrasHost,
  prize: LauncherPrize | null,
  shop: LauncherShop | null,
): () => void {
  if (!progressOn()) return () => undefined;
  const stickers = new Stickers(h, prize);
  // The hoard needs the shop's ladder and its gold: with the launcher shop off there is no hoard.
  const hoard = shop ? new Hoard(h, shop) : null;
  const payout = hoard ? new Payout(h) : null;
  if (hoard) {
    hoard.payout = payout;
    stickers.hoardPoint = () => hoard.point;
    hoard.onLink = () => stickers.offer('super');
  }
  cardSeam.build = buildCardDecor;
  const cta = buildBuyCta(h, prize, shop, () => stickers.showing);
  setDebugHook('__progressDebug', {
    stickers: () => stickers.debug,
    hoard: () => hoard?.debug ?? null,
    offer: (kind: Parameters<Stickers['offer']>[0], count?: number) => stickers.offer(kind, count),
    toast: (id: string) => stickers.offerToast(id),
    toastIds: () => toastIds(),
  });
  return () => {
    if (cardSeam.build === buildCardDecor) cardSeam.build = null;
    cta();
    payout?.destroy();
    hoard?.destroy();
    stickers.destroy();
  };
}
