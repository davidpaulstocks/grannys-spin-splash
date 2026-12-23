import type { Live, CueAt } from '../../../audio/orchestra/OrchestraCore';
import type { InstrumentId, Score } from '../../../audio/orchestra/score.types';

/** What the music needs of the orchestra. */
export interface OrchestraPort {
  cue(play: (live: Live, at: CueAt) => void, grid?: number): boolean;
  updateMix(spinners: readonly { charge: number }[]): void;
  onSpinnerHit(seat: number): void;
  setRoundProgress(progress: number): void;
  activeScore(): Score;
  seatInstrument(seat: number): InstrumentId | null;
  pollNotes(): unknown;
  pollEntrances(): unknown;
}
