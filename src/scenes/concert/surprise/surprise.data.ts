/** The surprise ladder (Poki research F3): something new every 45 to 90 s for a new player's first five minutes. */

/** What a surprise can be, each one an existing piece of the Concert. */
export type SurpriseKind =
  | 'treat'
  | 'rain'
  | 'shiny'
  | 'gramophone'
  | 'coins'
  | 'rainbow'
  | 'small';

/** One rung: the kind, and the live session time it is due from (ms). */
export interface SurpriseStep {
  readonly kind: SurpriseKind;
  readonly atMs: number;
}

/** The ladder, in order. Gaps run 45 to 90 s, so a rung is never close behind the one before. */
export const SURPRISE_LADDER: readonly SurpriseStep[] = [
  { kind: 'treat', atMs: 30_000 },
  { kind: 'rain', atMs: 80_000 },
  { kind: 'shiny', atMs: 135_000 },
  { kind: 'coins', atMs: 185_000 },
  { kind: 'gramophone', atMs: 235_000 },
  { kind: 'rainbow', atMs: 285_000 },
  { kind: 'small', atMs: 340_000 },
];

/** A rung never fires less than this after the one before it, ms. */
export const SURPRISE_MIN_GAP_MS = 45_000;
/** The ladder is for the first five minutes of a session, and stops being waited for after this, ms. */
export const LADDER_END_MS = 400_000;
/** A new player: this many bandleaders freed or fewer. */
export const LADDER_MAX_FREED = 0;
/** The chest of coins is worth this many musicians' next prices. */
export const COINS_CHEST_SEATS = 1;
/** The chest's words stay up this long, ms, and sit at this share of the view's height. */
export const COINS_BANNER_MS = 1500;
export const COINS_BANNER_Y_SHARE = 0.3;
