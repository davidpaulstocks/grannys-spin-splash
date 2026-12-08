/** Every world's score, by world id. A world without its own score borrows Garden's. */

import { familyOf, type InstrumentFamily } from '../orchestra/families';
import type { Score } from '../orchestra/score.types';
import { ANTARCTICA_SCORE } from './antarctica';
import { BEACH_SCORE } from './beach';
import { BOWLING_SCORE } from './bowling';
import { CAR_SCORE } from './car';
import { CASTLE_SCORE } from './castle';
import { CRICKET_SCORE } from './cricket';
import { DESERT_SCORE } from './desert';
import { DINO_SCORE } from './dino';
import { DISCO_SCORE } from './disco';
import { FINALE_SCORE } from './finale';
import { FUNFAIR_SCORE } from './funfair';
import { GARDEN_SCORE } from './garden';
import { HAUNTED_SCORE } from './haunted';
import { JUNGLE_SCORE } from './jungle';
import { KITCHEN_SCORE } from './kitchen';
import { MOUNTAINS_SCORE } from './mountains';
import { OFFICE_SCORE } from './office';
import { SALOON_SCORE } from './saloon';
import { SEA_SCORE } from './sea';
import { SHIP_SCORE } from './ship';
import { SPACE_SCORE } from './space';
import { SPEEDBOAT_SCORE } from './speedboat';
import { STADIUM_SCORE } from './stadium';
import { TOYSHOP_SCORE } from './toyshop';
import { TRAIN_SCORE } from './train';
import { TRAVELLING_SCORE } from './travelling';
import { WORKSHOP_SCORE } from './workshop';

export const SCORES: readonly Score[] = [
  GARDEN_SCORE,
  WORKSHOP_SCORE,
  KITCHEN_SCORE,
  FUNFAIR_SCORE,
  DISCO_SCORE,
  SHIP_SCORE,
  JUNGLE_SCORE,
  CASTLE_SCORE,
  BEACH_SCORE,
  SALOON_SCORE,
  HAUNTED_SCORE,
  TOYSHOP_SCORE,
  SEA_SCORE,
  DINO_SCORE,
  SPACE_SCORE,
  STADIUM_SCORE,
  ANTARCTICA_SCORE,
  DESERT_SCORE,
  SPEEDBOAT_SCORE,
  OFFICE_SCORE,
  CRICKET_SCORE,
  BOWLING_SCORE,
  CAR_SCORE,
  TRAIN_SCORE,
  MOUNTAINS_SCORE,
];

/** The Grand Finale's score and Granny's travelling theme (the map and menu music) are not any place's: they are kept out of `SCORES` (which is one per world) and join it here. */
export { FINALE_SCORE, TRAVELLING_SCORE };

/** Every score there is: one per world, the Grand Finale's and the travelling theme. */
export const ALL_SCORES: readonly Score[] = [...SCORES, FINALE_SCORE, TRAVELLING_SCORE];

const BY_ID: ReadonlyMap<string, Score> = new Map(ALL_SCORES.map((score) => [score.id, score]));

export function resolveScore(worldId: string): Score {
  return BY_ID.get(worldId) ?? GARDEN_SCORE;
}

/**
 * The names of the musicians at positions `from` (inclusive) to `to`
 * (exclusive) in a venue's line-up — who joins when the band grows from
 * `from` players to `to`.
 */
export function musiciansJoining(worldId: string, from: number, to: number): readonly string[] {
  const score = resolveScore(worldId);
  const names = new Map(score.seats.map((seat) => [seat.id, seat.name]));
  return score.lineup.slice(from, to).map((id) => names.get(id) ?? id);
}

/** Who is seated at a spinner: the name shown to the player and the section it belongs to. */
export interface Musician {
  readonly name: string;
  readonly family: InstrumentFamily;
}

/**
 * The musician at position `index` of a venue's line-up — the same order the
 * wall is built in and the orchestra seats in — or null beyond the line-up.
 */
export function musicianAt(worldId: string, index: number): Musician | null {
  const score = resolveScore(worldId);
  const seat = score.seats.find((part) => part.id === score.lineup[index]);
  return seat ? { name: seat.name, family: familyOf(seat.instrument) } : null;
}
