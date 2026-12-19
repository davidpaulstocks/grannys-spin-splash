/** How a wave ends on the wall: the bonus coins in a row, the cheer, the result words, the funnel. */

import { audioOrchestra } from '../../../../audio/AudioOrchestra';
import { waveFinished } from '../../../../systems/waveFunnel';
import type { ConcertKit } from '../../concertKit.types';
import type { WallBox, WaveResult } from './flyerRules';
import { waveEnd } from './waveFx';

const FINISH_COINS = 6;
const RESULT_Y_SHARE = 0.4;

/** Pays `bonus` (already clipped), and shows and sounds how the wave `result` ended. */
export function settleWave(kit: ConcertKit, a: WallBox, result: WaveResult, bonus: number): void {
  if (bonus > 0) {
    const row = (k: number): { x: number; y: number } => ({
      x: a.x + (a.width * (k + 0.5)) / FINISH_COINS,
      y: a.y + a.height / 2,
    });
    kit.pay.payBurst(
      Array.from({ length: FINISH_COINS }, (_, k) => row(k)),
      bonus,
    );
  }
  if (result === 'perfect' || result === 'cleared') audioOrchestra.accent('cheer');
  waveEnd(kit.scene, a.x + a.width / 2, a.y + a.height * RESULT_Y_SHARE, result);
  waveFinished(result);
}
