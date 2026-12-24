/**
 * A boomerang caught in Granny's hands (the `pay` arm), for the scene's fire host: its small bonus,
 * paid and floated as every pay is (the scene's scales apply), and the next shot ready at once (the
 * reload is refilled, and a press waiting for it throws now). Its flash and clack are `BoomerangFx`'s.
 */

import { floatPaid } from '../../hitpay/hitPayRules';
import type { ScenePieces } from '../../sceneHosts';
import { BOOMERANG } from './payload2.data';

/** The bonus floats this far above Granny's hands, px. */
const FLOAT_ABOVE_PX = 36;

/** Boomerang caught at (x, y): the bonus and a full pouch. */
export function boomerangCaught(p: ScenePieces, x: number, y: number): void {
  p.fire().reload.refill();
  const paid = p.hits().pay(BOOMERANG.catchGold, x, y, false);
  floatPaid(p.fx(), x, y - FLOAT_ABOVE_PX, paid, '#FFC93C');
}
