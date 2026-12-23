/** What the music's debug read-out shows. */

import type { MusicMode } from './musicRules';

/** One note the music sounded, for the debug read-out (`tone` is the pitch for a note of the tune, else a chord tone). */
export interface NoteRecord {
  readonly what: string;
  readonly tone: number;
  readonly atMs: number;
}

/** The read-out of `window.__carnivalMusicDebug.state()`. */
export interface MusicDebug {
  readonly world: string;
  readonly on: boolean;
  readonly total: number;
  readonly cap: number;
  /** One digit a seat: 1 when the musician has joined for the world. */
  readonly joined: string;
  /** One digit a seat: 1 when the musician plays now (the calm and the boss rearrange the band). */
  readonly playing: string;
  /** One letter a seat: 0 silent, l light, f full, o with its ornament. */
  readonly charges: string;
  /** Musicians away for two bars after a lost heart. */
  readonly away: readonly number[];
  /** What the band is held at under water: open, hush, knockedOut or lowHearts. */
  readonly hold: string;
  /** Granny's hearts as the music last read them (null with the jeopardy off). */
  readonly hearts: number | null;
  readonly splats: number;
  readonly clears: number;
  readonly mode: MusicMode;
  readonly bossShare: number | null;
  readonly lowPower: boolean;
  /** The band's layers, how many play now, and how many are kept for the world (`LiveBand`). */
  readonly layers: number;
  readonly live: number;
  readonly floor: number;
  /** The seat whose instrument the player's tune is played on (-1 when none carries a tune). */
  readonly lead: number;
  /** How many notes of the theme the player has played. */
  readonly tune: number;
  readonly notes: readonly NoteRecord[];
}
