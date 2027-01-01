/** What the reload gate (`skill/ReloadGate.ts`) asks of rapid fire: how long until a throw may leave, with several bombs allowed in the air. */

import { BOLT_SPEED } from '../carnival.data';
import type { Bolt } from '../controls/fire.types';
import { chainLeftMs } from '../bigcharge/chainSeam';
import { DESKCLICK } from '../deskclick/deskclick.data';
import { clickReloadMs, deskClicking } from '../deskclick/deskclickRules';
import { airMs, oneAir } from '../onebomb/oneAir';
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
/** A villain is out, for the mouse's own refill in every place (told by the mouse's scheme). */
export const clickAir: { boss: (() => boolean) | null } = { boss: null };

const landings = (bolts: readonly Bolt[]): number[] =>
  bolts
    .filter((b) => b.alive && !b.held)
    .map((b) => 1 + (b.left / (BOLT_SPEED * (b.speed ?? 1))) * 1000);

/** The reload gate has a say where a throw is one bomb or rapid. */
export const gateActive = (): boolean => oneBombNow() || rapidNow();

/** Ms until the throws in the air leave room for one more: the last bomb down (one bomb a throw), or a slot free (rapid fire). */
export function gateAirMs(): number {
  if (deskClicking())
    return Math.max(
      chainLeftMs(),
      slotWaitMs(landings(oneAir.bolts?.() ?? rapidAir.bolts?.() ?? []), DESKCLICK.airCap),
    );
  if (!rapidNow()) return airMs();
  return slotWaitMs(landings(rapidAir.bolts?.() ?? []), airCap(rapidAir.phone, bossOut()));
}

/** The pouch's refill after a throw (rapid fire: the short cooldown). */
export const gateReload = (was: number): number =>
  deskClicking()
    ? clickReloadMs(was, clickAir.boss?.() ?? false)
    : rapidNow()
      ? cooldownMs(rapidAir.phone, bossOut())
      : was;

/** When the pouch is ready after a throw at `now`. */
export const gateReadyAfter = (now: number, reloadMs: number, air: number): number =>
  deskClicking() || rapidNow() ? readyAt(now, reloadMs) : readyAfter(now, reloadMs, air);

/** A press this close to ready is kept, not ignored. */
export const gateBuffer = (): number => (rapidNow() ? RAPID_FIRE.bufferMs : RELOAD_BUFFER_MS);
