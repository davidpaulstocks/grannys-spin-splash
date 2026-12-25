/**
 * What has the stage this frame, read off the scene (shared by the stickers and the buy button,
 * `shop/cta/`): a moment that owns the screen (the cold open, a knock-out, the villain's fall, the
 * gloat, the cage's finale, the end of a world), a villain's warning (his arrival, a bomb aimed at
 * Granny, the calm before him), and the unlock moment (the present's drop to the catch).
 */

import type { ExtrasHost } from '../../CarnivalExtras';
import { activeJeopardy } from '../../jeopardy/jeopardyRuntime';
import type { LauncherPrize } from '../../prize/LauncherPrize';
import { isGloating } from '../../win/loss/gloatHook';
import type { ProgressHost } from '../progressHost';
import { first10Quiet } from '../../first10/first10State';

export interface StageTaken {
  readonly moment: boolean;
  readonly warning: boolean;
  readonly unlock: boolean;
}

export function stageTaken(
  h: ExtrasHost,
  road: ProgressHost,
  prize: LauncherPrize | null,
): StageTaken {
  const p = h.pieces;
  const s = p.state;
  const boss = p.boss();
  const ko = activeJeopardy()?.ko.active ?? false;
  const beaten = boss?.beaten ?? false;
  const aimed = boss?.missiles.some((m) => m.on && m.aimed) ?? false;
  return {
    moment:
      s.coldOpenHolds ||
      first10Quiet() ||
      s.mode !== 'play' ||
      ko ||
      beaten ||
      isGloating() ||
      (p.cage()?.active ?? false),
    warning: boss?.state === 'intro' || aimed || (road.bossOut() && !boss),
    // READY's glow alone does not take the stage.
    unlock: prize?.showing ?? false,
  };
}
