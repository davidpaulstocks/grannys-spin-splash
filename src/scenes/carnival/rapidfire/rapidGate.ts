/** What the reload gate (`skill/ReloadGate.ts`) asks of rapid fire: how long until a throw may leave, with several bombs allowed in the air. */

import { BOLT_SPEED } from '../carnival.data';
import type { Bolt } from '../controls/fire.types';
import { airMs } from '../onebomb/oneAir';
import { oneBombNow, readyAfter } from '../onebomb/onebombRules';
import { RELOAD_BUFFER_MS } from '../skill/skill.data';
import { RAPID_FIRE } from './rapidfire.data';
import { airCap, cooldownMs, readyAt, rapidNow, slotWaitMs } from './rapidRules';

/** The scene's bolts, told by `attachRapid`. */
export const rapidAir: {
  bolts: (() => readonly Bolt[]) | null;
  boss: (() => boolean) | null;
  phone: boolean;
} = {
  bolts: null,
  boss: null,
  phone: false,
};
const bossOut = (): boolean => rapidAir.boss?.() ?? false;

/** The reload gate has a say where a throw is one bomb or rapid. */
export const gateActive = (): boolean => oneBombNow() || rapidNow();

/** Ms until the throws in the air leave room for one more: the last bomb down (one bomb a throw), or a slot free (rapid fire). */
export function gateAirMs(): number {
  if (!rapidNow()) return airMs();
  const lands: number[] = [];
  for (const b of rapidAir.bolts?.() ?? [])
    if (b.alive && !b.held) lands.push(1 + (b.left / (BOLT_SPEED * (b.speed ?? 1))) * 1000);
  return slotWaitMs(lands, airCap(rapidAir.phone, bossOut()));
}

/** The pouch's refill after a throw (rapid fire: the short cooldown). */
export const gateReload = (was: number): number =>
  rapidNow() ? cooldownMs(rapidAir.phone, bossOut()) : was;

/** When the pouch is ready after a throw at `now`. */
export const gateReadyAfter = (now: number, reloadMs: number, air: number): number =>
  rapidNow() ? readyAt(now, reloadMs) : readyAfter(now, reloadMs, air);

/** A press this close to ready is kept, not ignored. */
export const gateBuffer = (): number => (rapidNow() ? RAPID_FIRE.bufferMs : RELOAD_BUFFER_MS);
