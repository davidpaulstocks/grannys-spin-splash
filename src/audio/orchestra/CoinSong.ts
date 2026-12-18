/** The coin ladder for whichever score is playing: rebuilt when the band changes, asked once per landed coin. */

import { CoinLadder, coinScale } from './coinLadder';
import type { Live } from './OrchestraCore';
import type { Score } from './score.types';
import { playCoinNote } from './setPieces';

export class CoinSong {
  private _score: Score | null = null;
  private _ladder: CoinLadder | null = null;

  /** A coin landed at `nowMs`: sings the next scale note on the chime, unless it is too soon after the last. */
  land(live: Live, nowMs: number, when: { step: number; time: number }): void {
    const { score } = live.conductor;
    if (this._score !== score || !this._ladder) {
      this._score = score;
      this._ladder = new CoinLadder(coinScale(score.tonic, score.mode));
    }
    const midi = this._ladder.next(nowMs);
    if (midi === null) return;
    playCoinNote(live.conductor, live.ctx, live.graph, midi, when.step, when.time);
  }
}

/** The one ladder the game's band sings its coins on. */
export const coinSong = new CoinSong();
