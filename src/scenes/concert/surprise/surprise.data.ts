/** The surprise ladder (Poki research F3): something new every 45 to 90 s for a new player's first five minutes. */

/** What a surprise can be, each one an existing piece of the Concert. */
export type SurpriseKind = 'treat' | 'rain' | 'shiny' | 'gramophone' | 'coins' | 'rainbow';

/** One rung: the kind, and the live session time it is due from (ms). */
export interface SurpriseStep {
  readonly kind: SurpriseKind;
  readonly atMs: number;
}

/**
 * Nothing surprising comes before this much live play, ms, nor before the player has broken this
 * many padlocks: Poki's players left at the first surprises, so the first one waits until the
 * basics are learnt and is a pure delight (a treat to shoot for coins).
 */
export const FIRST_SURPRISE_MIN_MS = 45_000;
export const FIRST_SURPRISE_MIN_PADLOCKS = 2;

/** The ladder, in order. Gaps run 45 to 90 s, so a rung is never close behind the one before. */
export const SURPRISE_LADDER: readonly SurpriseStep[] = [
  { kind: 'treat', atMs: FIRST_SURPRISE_MIN_MS },
  { kind: 'rain', atMs: 90_000 },
  { kind: 'shiny', atMs: 135_000 },
  { kind: 'coins', atMs: 185_000 },
  { kind: 'gramophone', atMs: 235_000 },
  { kind: 'rainbow', atMs: 285_000 },
];

/** A rung never fires less than this after the one before it, ms (one surprise at a time, a gap between). */
export const SURPRISE_MIN_GAP_MS = 30_000;
/** The ladder is for the first five minutes of a session, and stops being waited for after this, ms. */
export const LADDER_END_MS = 400_000;
/** A new player: this many bandleaders freed or fewer. */
export const LADDER_MAX_FREED = 0;
/** The chest of coins is worth this many musicians' next prices. */
export const COINS_CHEST_SEATS = 1;
/** The chest's words stay up this long, ms, and sit at this share of the view's height. */
export const COINS_BANNER_MS = 600;
export const COINS_BANNER_FADE_MS = 300;
export const COINS_BANNER_Y_SHARE = 0.16;
