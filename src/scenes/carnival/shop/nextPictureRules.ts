/** Which picture the next launcher's ring and buy card show (pure, unit-tested in `tests/unit/nextPicture.test.ts`; wiring in `nextPicture.ts`). */

import { showcaseKey, type HasPicture } from '../launchers/art/showcase';

/** The baked stand-in's key. */
export const FALLBACK_LAUNCHER = 'shop-launcher-fallback';

/** What to show for launcher `id`: its own picture when loaded, else the stand-in, and whether to fetch its own. */
export function pictureChoice(
  id: string,
  has: HasPicture,
  fallback: string = FALLBACK_LAUNCHER,
): { key: string; fetch: boolean; standIn: boolean } {
  const own = showcaseKey(id, has);
  if (own && has(own)) return { key: own, fetch: false, standIn: false };
  return { key: fallback, fetch: true, standIn: true };
}
