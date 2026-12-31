/**
 * A place's pack: fetched when the place is about to be played, added to the game's tables, and never waited for longer than a cap
 * (docs/LAZY_WORLDS_2026-12-30.md). A pack that cannot be had in time leaves the place painted with the old pool, as the kill switches
 * do: `packs.without` names it, so it has no stage either, and a pack that comes late waits for the next time the place is opened
 * rather than changing it while it is played.
 */

import { addRigs } from '../../../r3d/rigged/rigArt.data';
import { afterSeen } from '../../../look3d/look3d';
import { packs } from '../../../r3d/worlds/packState';
import { addMotion } from '../grounded/grounded.data';
import { addGang, setOf } from './gangSets';
import { PACKS } from './packLoaders';
import type { WorldPack } from './worldPack.types';

/** The longest a place waits for its pack before it is opened without it, ms. */
export const PACK_CAP_MS = 6000;

const asked = new Map<string, Promise<boolean>>();
/** Packs that came while their place was being played without them. */
const late = new Map<string, WorldPack>();

/** Whether `place` has all it needs of its gang (always, for a place with no pack). */
export const packIn = (place: string): boolean =>
  !Object.hasOwn(PACKS, place) || setOf(place) !== undefined;

/** Adds a pack to the tables (a second time is nothing). */
export function addPack(place: string, pack: WorldPack): void {
  if (setOf(place)) return;
  // The gang last: once it is in, the place is one with a gang.
  addMotion(pack.gang.members, pack.sideways);
  if (pack.rigs) addRigs(pack.rigs);
  addGang(place, pack.gang);
}

/** Fetches `place`'s pack and adds it. True when it is in; false when it could not be had (the next call tries again). Never throws. */
export function loadPack(place: string): Promise<boolean> {
  if (packIn(place)) return Promise.resolve(true);
  let promise = asked.get(place);
  if (!promise) {
    promise = (PACKS[place]?.() ?? Promise.reject(new Error('no pack'))).then(
      ({ PACK }) => {
        if (packs.without === place) late.set(place, PACK);
        else addPack(place, PACK);
        return packIn(place);
      },
      (err: unknown) => {
        asked.delete(place);
        console.info(`[world] ${place} is not here yet:`, err);
        return false;
      },
    );
    asked.set(place, promise);
  }
  return promise;
}

/** Opens `place`: calls `then` once its pack is in (at once when it is) or the cap has passed. Call it before anything of the place is made. */
export function withPack(place: string, then: () => void, capMs: number = PACK_CAP_MS): void {
  packs.without = '';
  const held = late.get(place);
  if (held) addPack(place, held);
  if (packIn(place)) return then();
  let went = false;
  const go = (): void => {
    if (went) return;
    went = true;
    stop();
    if (!packIn(place)) packs.without = place;
    then();
  };
  const stop = afterSeen(capMs, go);
  void loadPack(place).then(go);
}
