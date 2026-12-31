/** A golden world (the wheel landed on its golden segment): everything the show pays is doubled. Called as a world is built. */

import { saveManager } from '../../../systems/SaveManager';
import { attachGoldBadge } from '../reward/reveal/GoldBadge';
import type { WinHost } from '../win/winHost';
import { GOLD } from './wheel.data';
import { wheelOn } from './wheelArm';

export function attachWheelWorld(host: WinHost): void {
  if (!wheelOn()) return;
  if (saveManager.load().wheelGoldWorld !== host.placeId) return;
  host.state.payMul *= GOLD.goldMultiplier;
  attachGoldBadge(host, GOLD.goldMultiplier);
}
