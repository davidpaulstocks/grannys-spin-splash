/**
 * Who sings for each place (pure, unit-tested): the caged singer's own instrument, as the Grand Finale's
 * score gives every one of the 25 bandleaders (`FINALE_SCORE`, one seat a place, the seat's id the
 * place's): the frog a flute, the cat a tenor sax, the bear a music box. A drum or a shaker cannot carry
 * a tune; it plays its hit and the band's own bell sings the note.
 */

import { familyOf } from '../../../audio/orchestra/families';
import type { InstrumentId } from '../../../audio/orchestra/score.types';
import { FINALE_SCORE } from '../../../audio/scores/finale';
import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';

/** A singer's voice: its instrument, the floor its part sits on, and whether it can play a tune. */
export interface SingerVoice {
  readonly instrument: InstrumentId;
  readonly floor: number;
  readonly pitched: boolean;
}

/** The singer of `placeId`, or null for a place with no bandleader. */
export function singerVoice(placeId: string): SingerVoice | null {
  const part = FINALE_SCORE.seats.find((p) => p.id === placeId);
  if (!part) return null;
  return {
    instrument: part.instrument,
    floor: part.floor,
    pitched: familyOf(part.instrument) !== 'percussion',
  };
}

/** The journey index of a place (-1 off the journey). */
export function journeyIndexOf(placeId: string): number {
  return MAP_PLACES.findIndex((p) => p.id === placeId);
}

/** The place at a journey index. */
export function placeAt(index: number): string | null {
  return MAP_PLACES[index]?.id ?? null;
}
