/**
 * The rooms the bands play in, each described against the concert hall
 * (Garden's, `HALL_ROOM`): a fraction of its reverb, and where the tone
 * control starts. Garden has no entry — it plays in the hall itself.
 */

import { HALL_ROOM } from '../orchestra/OrchestraGraph';
import type { Room } from '../orchestra/score.types';

/** A room with `wetness` times the hall's reverb (both ends of the round) and its own opening brightness. */
function roomLike(wetness: number, toneMinHz: number = HALL_ROOM.toneMinHz): Room {
  return {
    reverbSendMin: HALL_ROOM.reverbSendMin * wetness,
    reverbSendMax: HALL_ROOM.reverbSendMax * wetness,
    toneMinHz,
  };
}

/** Reverb relative to the hall. */
const CLUB_WETNESS = 0.5;
const GARAGE_WETNESS = 0.25;
const BANDSTAND_WETNESS = 2 / 3;
const BALLROOM_WETNESS = 1.2;
const DECK_WETNESS = 0.3;
const CLEARING_WETNESS = 0.45;
const GREAT_HALL_WETNESS = 1.35;
const LAGOON_WETNESS = 0.4;
const SALOON_WETNESS = 1.6;
const MANSION_WETNESS = 1.5;
const TOY_SHOP_WETNESS = 0.55;
const REEF_WETNESS = 1.1;
const VALLEY_WETNESS = 0.9;
const STATION_WETNESS = 0.8;
const STADIUM_WETNESS = 1.0;
const GLACIER_WETNESS = 1.4;
const DUNES_WETNESS = 0.2;
const OPEN_WATER_WETNESS = 2.2;
const LOUNGE_WETNESS = 0.4;
const PAVILION_WETNESS = 0.6;
const ALLEY_WETNESS = 0.8;
const CABIN_WETNESS = 0.12;
const CARRIAGE_WETNESS = 0.35;
const MEADOW_WETNESS = 0.7;
const CURTAIN_WETNESS = 1.15;

/** Opening low-pass cutoffs for the bands that are bright from the first second. */
const GARAGE_TONE_MIN_HZ = 7000;
const BALLROOM_TONE_MIN_HZ = 6000;
const DECK_TONE_MIN_HZ = 6500;
const CLEARING_TONE_MIN_HZ = 6000;
const LAGOON_TONE_MIN_HZ = 6500;
const SALOON_TONE_MIN_HZ = 6000;
const TOY_SHOP_TONE_MIN_HZ = 5500;
const STATION_TONE_MIN_HZ = 7000;
const GLACIER_TONE_MIN_HZ = 7500;
const DUNES_TONE_MIN_HZ = 5500;
const OPEN_WATER_TONE_MIN_HZ = 7000;
const PAVILION_TONE_MIN_HZ = 6500;
const ALLEY_TONE_MIN_HZ = 6500;
const CABIN_TONE_MIN_HZ = 6000;
const CARRIAGE_TONE_MIN_HZ = 5000;
const MEADOW_TONE_MIN_HZ = 7000;
const CURTAIN_TONE_MIN_HZ = 6500;

/** Kitchen: a small jazz club — about half the hall's reverb. */
export const CLUB_ROOM: Room = roomLike(CLUB_WETNESS);
/** Workshop: dry and punchy, and bright from the first second. */
export const GARAGE_ROOM: Room = roomLike(GARAGE_WETNESS, GARAGE_TONE_MIN_HZ);
/** Funfair: an open bandstand — two thirds of the hall. */
export const BANDSTAND_ROOM: Room = roomLike(BANDSTAND_WETNESS);
/** Disco: big and glossy — a little more than the hall, bright from the start. */
export const BALLROOM_ROOM: Room = roomLike(BALLROOM_WETNESS, BALLROOM_TONE_MIN_HZ);
/** Pirate Ship: an open deck under the sky — little reverb, bright from the start. */
export const DECK_ROOM: Room = roomLike(DECK_WETNESS, DECK_TONE_MIN_HZ);
/** Jungle: a clearing among the trees, which hand a little of the sound back; bright from the start. */
export const CLEARING_ROOM: Room = roomLike(CLEARING_WETNESS, CLEARING_TONE_MIN_HZ);
/** Castle: a stone great hall, which rings longer than the concert hall; it opens dark and brightens with the round. */
export const GREAT_HALL_ROOM: Room = roomLike(GREAT_HALL_WETNESS);
/** Beach: a lagoon under open sky, a little reverb off the water, bright from the start. */
export const LAGOON_ROOM: Room = roomLike(LAGOON_WETNESS, LAGOON_TONE_MIN_HZ);
/** Wild West: a huge, empty canyon under a noon sky, a long reverb and bright from the start. */
export const SALOON_ROOM: Room = roomLike(SALOON_WETNESS, SALOON_TONE_MIN_HZ);
/** Haunted House: a big empty mansion, with a long echo. */
export const MANSION_ROOM: Room = roomLike(MANSION_WETNESS);
/** Toy Shop: a cosy shop of wood and shelves, soft and a little dark until the round opens it up. */
export const TOY_SHOP_ROOM: Room = roomLike(TOY_SHOP_WETNESS, TOY_SHOP_TONE_MIN_HZ);
/** Under the Sea: a reef, hushed and watery, with a long soft reverb. */
export const REEF_ROOM: Room = roomLike(REEF_WETNESS);
/** Dinosaur Valley: a wide open valley, with the cliffs handing the sound back. */
export const VALLEY_ROOM: Room = roomLike(VALLEY_WETNESS);
/** Space Station: a metal station, crisp and a little ringing, bright from the first second. */
export const STATION_ROOM: Room = roomLike(STATION_WETNESS, STATION_TONE_MIN_HZ);
/** Football Stadium: a huge open bowl, which swallows the sound and gives it back. */
export const STADIUM_ROOM: Room = roomLike(STADIUM_WETNESS);
/** Antarctica: an ice shelf, crisp and ringing for a long time, bright from the first second. */
export const GLACIER_ROOM: Room = roomLike(GLACIER_WETNESS, GLACIER_TONE_MIN_HZ);
/** Desert: open sand under a big sky, nearly dry, a little dark until the round opens it up. */
export const DUNES_ROOM: Room = roomLike(DUNES_WETNESS, DUNES_TONE_MIN_HZ);
/** Speedboat: spray and a spring reverb on everything, the wettest room in the game, bright from the first second. */
export const OPEN_WATER_ROOM: Room = roomLike(OPEN_WATER_WETNESS, OPEN_WATER_TONE_MIN_HZ);
/** Office: a carpeted lounge, small and soft. */
export const LOUNGE_ROOM: Room = roomLike(LOUNGE_WETNESS);
/** Cricket Pitch: a village pavilion on the green, a little wooden echo and bright from the start. */
export const PAVILION_ROOM: Room = roomLike(PAVILION_WETNESS, PAVILION_TONE_MIN_HZ);
/** Bowling Alley: a big hard-walled hall, bright and a little boomy. */
export const ALLEY_ROOM: Room = roomLike(ALLEY_WETNESS, ALLEY_TONE_MIN_HZ);
/** In the Car: the inside of a car, tiny, nearly dry and bright from the first second. */
export const CABIN_ROOM: Room = roomLike(CABIN_WETNESS, CABIN_TONE_MIN_HZ);
/** On the Train: a narrow wooden carriage, a little reverb and a touch dark until the round opens it up. */
export const CARRIAGE_ROOM: Room = roomLike(CARRIAGE_WETNESS, CARRIAGE_TONE_MIN_HZ);
/** Mountains: a mountain meadow, wide open, with a clean echo off the peaks. */
export const MEADOW_ROOM: Room = roomLike(MEADOW_WETNESS, MEADOW_TONE_MIN_HZ);

/** Grand Finale: the stage in front of the curtain, a touch more reverb than the hall and bright from the first bar. */
export const CURTAIN_ROOM: Room = roomLike(CURTAIN_WETNESS, CURTAIN_TONE_MIN_HZ);
