/**
 * Who the big surprises are, a roster for each of the 25 worlds. All painted already: the world's star,
 * co-star, critter and bouncer (set pieces and place cast, scaled up) bounce across the field, and its
 * big one (a sail, a scarf, a sheet, swing doors...) flaps across and blocks the view. The Garden also
 * has the pink bloomers, the original block. Nothing here is a new picture.
 */

import { BIG_ONE_PICTURE, BOUNCY_PICTURE } from '../waves/placeCast.data';
import { PIECE_ROWS } from '../setpiece/setPieces.data';

export type BigRole = 'bounce' | 'block';

export interface BigEntry {
  /** The picture in public/sprites/visitors/<file>.webp. */
  readonly file: string;
  readonly role: BigRole;
  /** What it shouts as it comes in (else the role's own). */
  readonly shout?: string;
}

/** Extra named ones: the Garden's bloomers (the one the owner remembers) and a few world touches. */
const EXTRA: Readonly<Record<string, readonly BigEntry[]>> = {
  garden: [
    { file: 'bloomers', role: 'block', shout: 'GRANNY’S BLOOMERS!' },
    { file: 'dust_bunny', role: 'bounce', shout: 'DUST BUNNY!' },
  ],
  kitchen: [{ file: 'cheese', role: 'bounce', shout: 'CHEESE ON THE RUN!' }],
  toyshop: [{ file: 'balloon_dog', role: 'bounce', shout: 'BALLOON DOG!' }],
  workshop: [{ file: 'dust_sheet', role: 'block' }],
  disco: [{ file: 'disco_gorilla', role: 'bounce', shout: 'KING GROOVE!' }],
  beach: [{ file: 'beach_towel', role: 'block', shout: 'FLYING TOWEL!' }],
  ship: [{ file: 'ship_barrel', role: 'bounce', shout: 'ROLL OUT THE BARREL!' }],
};

const picture = (art: { readonly type: string; readonly id?: string }): string | null =>
  (art.type === 'visitor' || art.type === 'regular') && art.id ? art.id : null;

/** The roster of `placeId` (4 to 7 characters; every world has at least one blocker and four bouncers). */
export function rosterFor(placeId: string): readonly BigEntry[] {
  const out: BigEntry[] = [];
  const seen = new Set<string>();
  const add = (e: BigEntry): void => {
    if (seen.has(e.file)) return;
    seen.add(e.file);
    out.push(e);
  };
  for (const row of PIECE_ROWS) {
    if (row[0] !== placeId) continue;
    const f = picture(row[2]);
    if (f) add({ file: f, role: 'bounce' });
  }
  const bouncer = BOUNCY_PICTURE[placeId];
  if (bouncer) add({ file: bouncer, role: 'bounce' });
  const big = BIG_ONE_PICTURE[placeId];
  if (big) add({ file: big, role: 'block' });
  for (const e of EXTRA[placeId] ?? []) add(e);
  return out;
}

/** Every file any roster names (the test checks each picture exists). */
export function allRosterFiles(places: readonly string[]): string[] {
  return [...new Set(places.flatMap((p) => rosterFor(p).map((e) => e.file)))];
}
