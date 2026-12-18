/** What the Conductor is handed each step, and what it tells the wall. */

export interface ConductorState {
  /** Charge 0–1 per seat, in seat order. Seats beyond the array are silent. */
  readonly charges: readonly number[];
  readonly frenzy: boolean;
  readonly finale: boolean;
}

/** Called for every note a seated musician plays, so the wall can move with the music. */
export type NoteListener = (seat: number, time: number, velocity: number) => void;
