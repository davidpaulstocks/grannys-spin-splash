/**
 * The one place that says how a launcher looks and what it is called, wherever it is shown (pure,
 * unit-tested in `tests/unit/launcherLook.test.ts`): the HUD's ring, the buy card, the unlock
 * moment, the Line-Up, the prize and the old launcher flown to the pip all ask here.
 *
 * The rule (the owner, 2026-12-24: "replace the launcher artwork with the new artwork everywhere"):
 * a launcher whose new art is in (`NEW_LAUNCHER_ART`) is only ever shown in its new pictures. While
 * they load nothing is shown (the caller hides it or holds the moment a beat), never today's side-on
 * picture. A launcher without new art keeps its old pictures. Its name comes from the catalogue row
 * of the same id, so the name and the picture always belong to the launcher being received.
 */

import { SPRITE_KEYS } from '../../../../assets/keys';
import { artIdOf, rowOf } from '../catalogRules';
import { NEW_LAUNCHER_ART, type NewLauncherArt } from './newArt.data';
import { newArtCard, newRigFrame, type Picture } from './newArtRules';

/**
 * What a picture is for: `card` a collectible shown at card size (the ring, the buy card, the prize,
 * the Line-Up's row, the present's label, the old launcher's flight), `hero` the same shown large,
 * `icon` a small mark, `rig` the launcher alone as held (its rest frame).
 */
export type LauncherPurpose = 'card' | 'hero' | 'icon' | 'rig';

/** Whether a picture is loaded (the scene's texture cache, or a test's set). */
export type HasPicture = (key: string) => boolean;

/** True when launcher `id` has new art: then only its new pictures are ever shown. */
export function wearsNewArt(
  id: string,
  table: Readonly<Record<string, NewLauncherArt>> = NEW_LAUNCHER_ART,
): boolean {
  return Object.prototype.hasOwnProperty.call(table, id);
}

function oldSide(id: string): Picture {
  const art = artIdOf(id);
  return { key: SPRITE_KEYS.gun(art), path: SPRITE_KEYS.gunPath(art) };
}

/**
 * The pictures that may stand for launcher `id` for `purpose`, best first. For a launcher with new
 * art every one of them is new; the first is the one to fetch.
 */
export function launcherPictures(
  id: string,
  purpose: LauncherPurpose,
  table: Readonly<Record<string, NewLauncherArt>> = NEW_LAUNCHER_ART,
): readonly Picture[] {
  if (wearsNewArt(id, table)) {
    const card = newArtCard(id, false, table) as Picture;
    if (purpose === 'hero') return [newArtCard(id, true, table) as Picture, card];
    if (purpose === 'rig') return [newRigFrame(id, 'a')];
    return [card];
  }
  if (purpose === 'hero') {
    const art = artIdOf(id);
    return [{ key: SPRITE_KEYS.gunHero(art), path: SPRITE_KEYS.gunHeroPath(art) }, oldSide(id)];
  }
  return [oldSide(id)];
}

/** The picture to fetch for launcher `id` and `purpose` (the best one). */
export function launcherPictureWanted(id: string, purpose: LauncherPurpose): Picture {
  return launcherPictures(id, purpose)[0] as Picture;
}

/**
 * The key to show for launcher `id` and `purpose` given what is loaded, or null while none of its
 * allowed pictures is in (never an old picture for a launcher with new art).
 */
export function launcherPictureKey(
  id: string,
  purpose: LauncherPurpose,
  has: HasPicture,
  table: Readonly<Record<string, NewLauncherArt>> = NEW_LAUNCHER_ART,
): string | null {
  for (const p of launcherPictures(id, purpose, table)) if (has(p.key)) return p.key;
  return null;
}

/** The key a moment waits for before it shows launcher `id` (its card, or its old side picture). */
export function launcherPictureAwaited(id: string): string {
  return launcherPictureWanted(id, 'card').key;
}

/** True when `key` is one of launcher `id`'s new pictures (card or hero). */
export function isNewArtKey(id: string, key: string): boolean {
  return key === newArtCard(id)?.key || key === newArtCard(id, true)?.key;
}

/** Launcher `id`'s display name: the catalogue row's, the same id as its pictures ('' for an unknown id). */
export function launcherName(id: string): string {
  return rowOf(id)?.name ?? '';
}
