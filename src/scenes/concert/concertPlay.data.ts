/** The numbers of the Concert's scene (ConcertScene and its kit), apart from the rules' own in concert.data.ts. */

/** The bank is written to the save this often, ms, so leaving never loses more than this. */
export const SAVE_EVERY_MS = 2000;
/** A place's opening musician is already playing at this speed (full is 100) on the first frame, held this long. */
export const OPENING_SPEED = 60;
export const OPENING_HOLD_MS = 1500;
/** A musician just bought comes in at this speed, held this long, so the purchase pays and shows at once. */
export const NEWCOMER_SPEED = 60;
export const NEWCOMER_HOLD_MS = 1500;
/** A full band sets off a Splash Frenzy this long, at most once in every gap, and only with this many musicians or more. */
export const CONCERT_FRENZY_MS = 2500;
export const CONCERT_FRENZY_GAP_MS = 10_000;
export const CONCERT_FRENZY_MIN_BAND = 3;
/** The wall winds down at the show's middle act (hold 1.6 s, wind-down 1.8x): instruments slow when left alone, so there is always one to keep going (2026-12-18, the wheels never slowed). */
export const CONCERT_WALL_ACT = 1;
/** The water is endless: the tank is refilled under this share. */
export const TANK_REFILL_BELOW = 0.25;
/** How big the room sounds (the score's arc) with one musician and with the whole band. */
export const ARC_EMPTY = 0.1;
export const ARC_FULL = 0.78;
/** The pause fades the sound out over this long, ms. */
export const PAUSE_FADE_MS = 100;
/** The temporary bank readout's depth (B10's HUD replaces it). */
export const COUNTER_DEPTH = 220;
