/** What the music's debug read-out shows. */

import type { MusicMode } from './musicRules';

/** One note the music sounded, for the debug read-out. */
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
  readonly splats: number;
  readonly clears: number;
  readonly mode: MusicMode;
  readonly bossShare: number | null;
  readonly lowPower: boolean;
  readonly notes: readonly NoteRecord[];
}
