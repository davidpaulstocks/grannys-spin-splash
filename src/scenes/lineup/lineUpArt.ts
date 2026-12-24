/**
 * Which picture the Line-Up shows for a launcher, and fetching it on demand: the choice is
 * `carnival/launchers/art/launcherLook.ts`'s (its new card and hero once its new art is in, and
 * never an old picture then; else its big reveal picture for the one in the middle, else its side). The big pictures fetched
 * here are freed when the Line-Up closes.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { fetchGunArt } from '../../entities/gun/gunArtLoader';
import {
  launcherPictureKey,
  launcherPictureWanted,
  wearsNewArt,
} from '../carnival/launchers/art/launcherLook';
import { newArtCard } from '../carnival/launchers/art/newArtRules';
import { artIdOf } from '../carnival/launchers/catalogRules';
import { sideKey } from '../carnival/launchers/launcherDefs';
import { TICK_STICKER_KEY, TICK_STICKER_PATH } from '../carnival/progress/tickSticker';

/** The best picture of `id` already loaded in `scene`, or null (never an old one once its new art is in). */
export function pictureKey(scene: Phaser.Scene, id: string, big: boolean): string | null {
  return launcherPictureKey(id, big ? 'hero' : 'card', (k) => scene.textures.exists(k));
}

export class LineUpArt {
  private readonly _mine = new Set<string>();
  private readonly _asked = new Set<string>();
  private _released = false;

  constructor(private readonly _scene: Phaser.Scene) {}

  /** Makes sure the pictures of `ids` (and the big one of `bigId`) are on their way; `onArrived` runs when some land. */
  want(ids: readonly string[], bigId: string | null, onArrived: () => void): void {
    this._fetch({ key: TICK_STICKER_KEY, path: TICK_STICKER_PATH }, onArrived, false);
    const s = this._scene;
    const fresh = ids.filter((id) => wearsNewArt(id));
    const side = ids.filter((id) => !wearsNewArt(id) && !s.textures.exists(sideKey(id)));
    if (side.length > 0) fetchGunArt(s, side.map(artIdOf), onArrived);
    for (const id of fresh) this._fetch(launcherPictureWanted(id, 'card'), onArrived, false);
    if (bigId === null) return;
    const art = newArtCard(bigId, true);
    const [key, path] = art
      ? [art.key, art.path]
      : [SPRITE_KEYS.gunHero(artIdOf(bigId)), SPRITE_KEYS.gunHeroPath(artIdOf(bigId))];
    this._fetch({ key, path }, onArrived, true);
  }

  /** Fetches one picture once; `mine`: freed when the Line-Up closes (a card is kept for play). */
  private _fetch(p: { key: string; path: string }, onArrived: () => void, mine: boolean): void {
    const s = this._scene;
    const { key, path } = p;
    if (s.textures.exists(key) || this._asked.has(key)) return;
    this._asked.add(key);
    if (mine) this._mine.add(key);
    s.load.once(`filecomplete-image-${key}`, () => {
      // Arrived after the Line-Up closed: freed at once.
      if (this._released && mine) s.textures.remove(key);
      else if (s.sys.isActive()) onArrived();
    });
    s.load.image(key, path);
    if (!s.load.isLoading()) s.load.start();
  }

  /** Frees the big pictures this Line-Up fetched. */
  release(): void {
    const s = this._scene;
    this._released = true;
    for (const key of this._mine) if (s.textures.exists(key)) s.textures.remove(key);
    this._mine.clear();
  }
}
