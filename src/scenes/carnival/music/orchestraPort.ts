import type { Live, CueAt } from '../../../audio/orchestra/OrchestraCore';
import type { InstrumentId, Score } from '../../../audio/orchestra/score.types';

/** What the music needs of the orchestra (`AudioOrchestra` is one; a test hands it a fake). */
export interface OrchestraPort {
  cue(play: (live: Live, at: CueAt) => void, grid?: number): boolean;
  /** Notes over a band whose clock may have stopped on its closing chord. */
  ringCue(play: (live: Live, at: CueAt) => void): boolean;
  updateMix(spinners: readonly { charge: number }[]): void;
  onSpinnerHit(seat: number): void;
  setRoundProgress(progress: number): void;
  /** The fanfare and the score's own Splash Frenzy lines, every seat at full. */
  onFrenzyStart(): void;
  /** The closing chord on `step`, the clock stopping there. */
  finishAt(step: number): void;
  activeScore(): Score;
  seatInstrument(seat: number): InstrumentId | null;
  pollNotes(): unknown;
  pollEntrances(): unknown;
}
