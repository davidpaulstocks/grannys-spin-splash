/** The shop under the new win and wheel (docs/WIN_AND_WHEEL_PLAN_2026-12-31.md, P5): nothing is sold and no padlock pays in a world; its three padlocks' gold falls with the villain's. And when something has the stage. */

import { view } from '../../../utils/view';
import type { ExtrasView } from '../CarnivalExtras';
import { launcherStepsAsideForBoss } from '../hud/hudLayout';
import type { ScenePieces } from '../sceneHosts';
import { activeJeopardy } from '../jeopardy/jeopardyRuntime';
import { padlockGold, type BurstAsk } from './launcherEconomy';

const LOCKS = [0, 1, 2] as const;

/** What a world's three padlocks used to pay, with no top-up toward a price (nothing is bought with it here). */
export function locksGold(ask: BurstAsk, ownShots: number): number {
  return LOCKS.reduce<number>(
    (sum, lock) => sum + padlockGold({ ...ask, gold: Infinity, ownShots, lock, chest: false }),
    0,
  );
}

/** Something has the stage: the villain's warning or entrance, the cage's climax, a show, a knock-out, the end of a world, a hit-stop. */
export function shopBusy(p: ScenePieces, v: ExtrasView, prizeShowing: boolean): boolean {
  const s = p.state;
  const boss = p.boss();
  return (
    v.mode !== 'play' ||
    !s.live ||
    s.coldOpenHolds ||
    s.freezeMs > 0 ||
    v.bursting ||
    v.finished ||
    (p.cage()?.active ?? false) ||
    prizeShowing ||
    (v.bossUp && !boss) ||
    (boss !== null && boss.state !== 'fight') ||
    (activeJeopardy()?.ko.active ?? false)
  );
}

/** Upright, the boss's bar takes the launcher's place beside the cage: the launcher steps aside while he is out. */
export function bossAside(p: ScenePieces): boolean {
  const boss = p.boss();
  return (
    launcherStepsAsideForBoss(view) &&
    boss !== null &&
    (boss.state === 'intro' || boss.state === 'fight')
  );
}
