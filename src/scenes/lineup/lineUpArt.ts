/**
 * Which picture the Line-Up shows for a launcher, and fetching it on demand. Best first: its new card
 * once its new art is in (`artReady`, `launcherCardKey`), else its big reveal picture (the gun's
 * `hero.webp`) for the one in the middle, else its small side-on picture. The big pictures fetched
 * here are freed when the Line-Up closes.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { fetchGunArt } from '../../entities/gun/gunArtLoader';
import { newArtCard } from '../carnival/launchers/art/newArtRules';
import { artIdOf } from '../carnival/launchers/catalogRules';
import { sideKey } from '../carnival/launchers/launcherDefs';

/** The best picture of `id` already loaded in `scene`, or null. */
export function pictureKey(scene: Phaser.Scene, id: string, big: boolean): string | null {
  const tx = scene.textures;
  const hero = newArtCard(id, true);
  if (big && hero && tx.exists(hero.key)) return hero.key;
  const card = newArtCard(id);
  if (card && tx.exists(card.key)) return card.key;
  const gunHero = SPRITE_KEYS.gunHero(artIdOf(id));
  if (big && !card && tx.exists(gunHero)) return gunHero;
  const side = sideKey(id);
  return tx.exists(side) ? side : null;
}

export class LineUpArt {
  private readonly _mine = new Set<string>();
  private readonly _asked = new Set<string>();
  private _released = false;

  constructor(private readonly _scene: Phaser.Scene) {}

  /** Makes sure the pictures of `ids` (and the big one of `bigId`) are on their way; `onArrived` runs when some land. */
  want(ids: readonly string[], bigId: string | null, onArrived: () => void): void {
    const s = this._scene;
    const side = ids.filter((id) => !s.textures.exists(sideKey(id))).map(artIdOf);
    if (side.length > 0) fetchGunArt(s, side, onArrived);
    if (bigId === null) return;
    const art = newArtCard(bigId, true);
    const [key, path] = art
      ? [art.key, art.path]
      : [SPRITE_KEYS.gunHero(artIdOf(bigId)), SPRITE_KEYS.gunHeroPath(artIdOf(bigId))];
    if (s.textures.exists(key) || this._asked.has(key)) return;
    this._asked.add(key);
    this._mine.add(key);
    s.load.once(`filecomplete-image-${key}`, () => {
      // Arrived after the Line-Up closed: freed at once.
      if (this._released) s.textures.remove(key);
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
