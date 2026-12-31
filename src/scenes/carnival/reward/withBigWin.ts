/**
 * Puts the Big Win on the killing blow: the boss's host as it was, except that when a Big Win takes the
 * blow, the chest, the cage's finale and the round's ending that follow the villain's fall are not asked
 * for; the Big Win's `done` ends the round itself. With none (or the switch off) nothing differs.
 */

import { saveManager } from '../../../systems/SaveManager';
import type { BossHost } from '../CarnivalBoss';
import type { ScenePieces } from '../sceneHosts';
import { freedCount } from '../win/album';
import { RewardClock } from './rewardClock';
import { killingBlow } from './winPlay';
import { bigWinPlayed, clearWin, startBigWin } from './rewardSeam';

export function withBigWin(p: ScenePieces, host: BossHost): BossHost {
  clearWin(); // a new villain
  return {
    ...host,
    defeatImpact: () => {
      killingBlow(p.state);
      host.defeatImpact();
      const t = p.boss()?.target;
      if (!t) return;
      const win = {
        placeId: p.placeId,
        first: freedCount(saveManager.load()) === 0,
        clock: new RewardClock(),
      };
      startBigWin({ pieces: p, win, villain: { x: t.x, y: t.y, size: t.size } }, () =>
        p.endRound(true),
      );
    },
    cheer: () => {
      if (!bigWinPlayed()) host.cheer();
    },
    finished: (won) => {
      if (!bigWinPlayed()) host.finished(won);
    },
  };
}
