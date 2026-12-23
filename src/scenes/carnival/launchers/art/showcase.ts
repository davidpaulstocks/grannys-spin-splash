/**
 * Which picture stands for a launcher wherever the collectible is shown (pure, unit-tested in
 * `tests/unit/showcase.test.ts`): the Line-Up's row and panel, the won-launcher moment and the gold
 * bar's next launcher. Once its new art is in, its card (the hero picture where it is shown large),
 * the same object as the rig in her hands; today's side-on picture while that loads, and always for a
 * launcher whose new art is not in.
 */

import { sideKey } from '../launcherDefs';
import { newArtCard, type Picture } from './newArtRules';

/** Whether a picture is loaded (the scene's texture cache, or a test's set). */
export type HasPicture = (key: string) => boolean;

/** The key to show for launcher `id` (`big`: the hero picture is preferred), given what is loaded. */
export function showcaseKey(id: string, has: HasPicture, big = false): string {
  const hero = big ? newArtCard(id, true) : null;
  if (hero && has(hero.key)) return hero.key;
  const card = newArtCard(id);
  if (card && has(card.key)) return card.key;
  return sideKey(id);
}

/** True when `key` is one of launcher `id`'s new pictures (its card or hero), not today's side picture. */
export function isShowcaseArt(id: string, key: string): boolean {
  return key === newArtCard(id)?.key || key === newArtCard(id, true)?.key;
}

/** The new picture still to fetch for launcher `id`'s showcase (`big`: its hero), or null (none, or in already). */
export function showcaseToFetch(id: string, has: HasPicture, big = false): Picture | null {
  const want = newArtCard(id, big);
  return want && !has(want.key) ? want : null;
}

/** The picture a prize waits for before it is shown: its card once its new art is in, else its side picture. */
export function prizeWaitsFor(id: string): string {
  return newArtCard(id)?.key ?? sideKey(id);
}

/**
 * How much to scale a collectible picture `width` x `height` to stand `box` px across: a card is fitted
 * by its longer side (a tall card in a square), today's side picture by its width, as it always was.
 */
export function showcaseFit(box: number, width: number, height: number, card: boolean): number {
  return box / Math.max(1, card ? Math.max(width, height) : width);
}
