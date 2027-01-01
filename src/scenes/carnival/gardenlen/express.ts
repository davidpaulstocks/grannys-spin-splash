/** Whether the stage is the 40-second Garden, and its villain's three hits (pure but for the save; unit-tested). */

import { featureOn } from '../../../systems/featureSwitch';
import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { saveManager } from '../../../systems/SaveManager';
import type { SaveData } from '../../../types/save';
import { EXPRESS_BOSS, EXPRESS_ON, EXPRESS_PARAM } from './express.data';
import { GARDENLEN_PLACE } from './gardenLen.data';

/** The rule: the Garden, by a player who has never freed anyone. */
export const expressFor = (
  placeId: string,
  save: Pick<SaveData, 'showStars'>,
  on: boolean,
): boolean =>
  on && placeId === GARDENLEN_PLACE && !Object.values(save.showStars).some((n) => n > 0);

/** Settled for the scene: the win is saved while the Garden still stands, and its rules must not change under it. */
let settled: boolean | null = null;

/** The switch; a test link that names another Garden (`?arm=gardenlen:long`, `?garden=quick`) gets that one. */
export const expressSwitch = (): boolean =>
  featureOn(EXPRESS_PARAM, EXPRESS_ON) &&
  !(TEST_LINKS_ENABLED && /gardenlen:|[?&]garden=/.test(pageSearch()));

/** Whether `placeId` is played as the 40-second Garden now. */
export function expressNow(placeId: string): boolean {
  if (placeId !== GARDENLEN_PLACE) return false;
  settled ??= expressFor(placeId, saveManager.load(), expressSwitch());
  return settled;
}

/** The scene is over (read it again next time), or a test settles it. */
export function resetExpress(on: boolean | null = null): void {
  settled = on;
}

/** The express villain's count: what each hit takes, in his own hit points. */
export class ExpressHits {
  private _lastMs = -Infinity;

  /** A hit at `ageMs` of his life: a third of him, or nothing when it belongs to the throw before. */
  take(ageMs: number, maxHp: number): number {
    if (ageMs - this._lastMs < EXPRESS_BOSS.onceMs) return 0;
    this._lastMs = ageMs;
    return (maxHp / EXPRESS_BOSS.hits) * (1 + 1e-9);
  }
}

/** His three hits where the stage is the 40-second Garden, else null (the usual fight). */
export const expressBoss = (placeId: string): ExpressHits | null =>
  expressNow(placeId) ? new ExpressHits() : null;
