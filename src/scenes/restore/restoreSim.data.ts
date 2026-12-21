/**
 * The model players of `restoreSim.ts` (lane 14). These are assumptions about people, not game
 * constants: how fast water is put on a target, how long a player takes to notice a new thing and
 * to move to the next, whether they press the bus. The game's own numbers stay in `restore.data.ts`.
 * A model player is several times quicker than a real newcomer (the Show's and the Concert's bots
 * both were), so the sim checks the design's arithmetic and the recordings check the design.
 */

export interface SimPlayer {
  readonly name: 'quick' | 'relaxed' | 'slow' | 'mashing';
  /** Seconds of water landed on the target per second of play (1 is a steady stream; mashing is 1.6). */
  readonly rate: number;
  /** After a new thing appears, this long passes before the player starts on it, s. */
  readonly noticeS: number;
  /** After one thing is finished, this long passes before the player starts the next one that is already there, s. */
  readonly hopS: number;
  /** True when the player presses the bus to send it off; false when it leaves by itself. */
  readonly pressesBus: boolean;
}

/** The four model players. */
export const SIM_PLAYERS: Readonly<Record<SimPlayer['name'], SimPlayer>> = {
  quick: { name: 'quick', rate: 1, noticeS: 1.4, hopS: 1, pressesBus: true },
  relaxed: { name: 'relaxed', rate: 0.55, noticeS: 3.5, hopS: 3, pressesBus: true },
  slow: { name: 'slow', rate: 0.35, noticeS: 6, hopS: 5, pressesBus: false },
  mashing: { name: 'mashing', rate: 1.6, noticeS: 0, hopS: 0, pressesBus: true },
};

/** The sim's time step, ms. */
export const SIM_STEP_MS = 50;
/** A shot's flight from the muzzle to the picture: the first colour shows this long after the first input, s. */
export const SIM_FLIGHT_S = 0.3;
/** A place that has not finished by this long is given up (a runaway guard), s. */
export const SIM_LIMIT_S = 1200;
/** How many places the journey walks. */
export const SIM_PLACES = 4;
/** Seconds of the first minutes the "nothing new" gap is read over. */
export const SIM_QUIET_WINDOW_S = 360;
/** The first seconds in which beats begun are counted. */
export const SIM_BEAT_WINDOW_S = 30;
/** The first small Dry-ling of a place arrives this long after the place opens (it is "in view in its first five seconds"), ms. */
export const SIM_DRY_OPEN_MS = 4000;

/**
 * What the lead would change to make every floor and window of section 3.3 hold: seconds of water
 * each size asks in the Garden, against `SOAK_S` of small 3.5, medium 5, large 7 (about 1.43 times as
 * much; the places keep their `SOAK_PLACE_STEP`). A proposal for the lead; `restore.data.ts` is untouched.
 */
export const PROPOSED_SOAK_S = { small: 5, medium: 7.5, large: 10 } as const;
