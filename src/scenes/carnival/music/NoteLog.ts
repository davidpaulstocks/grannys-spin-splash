import { familyOf } from '../../../audio/orchestra/families';
import type { InstrumentId } from '../../../audio/orchestra/score.types';
import type { NoteRecord } from './musicDebug.types';

const RECENT_NOTES = 24;

/** The last few notes the music played (for the debug read-out). */
export class NoteLog {
  private readonly _notes: NoteRecord[] = [];

  constructor(private readonly _clock: () => number) {}

  /** Remembers one note. */
  record(what: string, tone: number): void {
    this._notes.push({ what, tone, atMs: Math.round(this._clock()) });
    if (this._notes.length > RECENT_NOTES) this._notes.shift();
  }

  /** A copy of the recent notes. */
  all(): NoteRecord[] {
    return [...this._notes];
  }
}

/** A row of flags as a string of ones and zeros. */
export function bits(flags: readonly boolean[]): string {
  return flags.map((x) => (x ? 1 : 0)).join('');
}

/** The band's first joined woodwind, when it has one (the air voice plays on it). */
export function firstWoodwind(
  mask: readonly boolean[],
  seatInstrument: (seat: number) => InstrumentId | null | undefined,
): InstrumentId | null {
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i]) continue;
    const id = seatInstrument(i);
    if (id && familyOf(id) === 'woodwind') return id;
  }
  return null;
}
