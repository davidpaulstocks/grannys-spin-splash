/** The pictures the end-of-place moment draws: their texture keys and files. */

import { SPRITE_KEYS } from '../../../assets/keys';
import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { asVisitorId, villainOf } from '../bosses/villains.data';
import { CAGE_PICTURES } from '../../show/cageArt';

export { journeyPicture, pencilPicture, type Picture } from './journeyRules';
import type { Picture } from './journeyRules';

/** The bus seen from above, nose up (the Concert's tour bus picture, under its own key). */
export const BUS_PICTURE: Picture = { key: 'bus_top', path: 'sprites/bus/bus_top.webp' };

/** A singer's picture, and its sad one (keys shared with the carnival's own loader). */
export const singerPicture = (placeId: string): Picture => ({
  key: `carn_leader_${placeId}`,
  path: `sprites/bandleaders/${placeId}.webp`,
});
export const sadPicture = (placeId: string): Picture => ({
  key: `carn_leader_sad_${placeId}`,
  path: `sprites/bandleaders/${placeId}_sad.webp`,
});

/** The villain of a place as he taunts (null for a place with none of its own). */
export function villainPicture(placeId: string, pose: 'idle' | 'laugh' = 'idle'): Picture | null {
  const v = villainOf(placeId);
  const file = v ? ((pose === 'laugh' ? v.poses.laugh : undefined) ?? v.poses.idle) : undefined;
  if (!file) return null;
  const id = asVisitorId(file);
  return { key: SPRITE_KEYS.visitor(id), path: SPRITE_KEYS.visitorPath(id) };
}

/** The cage's two layers (already loaded by every carnival world). */
export const CAGE_BACK = CAGE_PICTURES[0]?.key ?? '';
export const CAGE_FRONT = CAGE_PICTURES[1]?.key ?? '';

/** The place id at a journey index ('' off the journey). */
export const placeAt = (index: number): string => MAP_PLACES[index]?.id ?? '';
