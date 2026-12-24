/**
 * Which picture stands for a launcher wherever the collectible is shown (pure, unit-tested in
 * `tests/unit/showcase.test.ts`): the Line-Up's row and panel, the won-launcher moment and the gold
 * bar's next launcher. Once its new art is in, its card (the hero picture where it is shown large),
 * the same object as the rig in her hands; never today's side-on picture once new art exists (while the
 * card loads the key returned is the card's, not yet loaded, so the caller hides it). Today's side
 * picture only for a launcher whose new art is not in. The choice itself is `launcherLook.ts`'s.
 */

import { sideKey } from '../launcherDefs';
import { isNewArtKey, launcherPictureAwaited, launcherPictureKey, wearsNewArt } from './launcherLook';
import { newArtCard, type Picture } from './newArtRules';

/** Whether a picture is loaded (the scene's texture cache, or a test's set). */
export type HasPicture = (key: string) => boolean;

/** The key to show for launcher `id` (`big`: the hero picture is preferred), given what is loaded. */
export function showcaseKey(id: string, has: HasPicture, big = false): string {
  if (!wearsNewArt(id)) return sideKey(id);
  return launcherPictureKey(id, big ? 'hero' : 'card', has) ?? launcherPictureAwaited(id);
}

/** True when `key` is one of launcher `id`'s new pictures (its card or hero), not today's side picture. */
export function isShowcaseArt(id: string, key: string): boolean {
  return isNewArtKey(id, key);
}

/** The new picture still to fetch for launcher `id`'s showcase (`big`: its hero), or null (none, or in already). */
export function showcaseToFetch(id: string, has: HasPicture, big = false): Picture | null {
  const want = newArtCard(id, big);
  return want && !has(want.key) ? want : null;
}

/** The picture a prize waits for before it is shown: its card once its new art is in, else its side picture. */
export function prizeWaitsFor(id: string): string {
  return launcherPictureAwaited(id);
}

/**
 * How much to scale a collectible picture `width` x `height` to stand `box` px across: a card is fitted
 * by its longer side (a tall card in a square), today's side picture by its width, as it always was.
 */
export function showcaseFit(box: number, width: number, height: number, card: boolean): number {
  return box / Math.max(1, card ? Math.max(width, height) : width);
}
