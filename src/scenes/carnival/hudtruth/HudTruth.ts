/**
 * HUD truth on the scene: the coin total under the hearts and the level ring round the pouch, both for the lean
 * HUD (the full HUD already has a counter and a bar). Built by `CarnivalExtras` and stepped by it each frame; each
 * piece has its own kill switch (`hudtruth.data.ts`).
 */

import { featureOn } from '../../../systems/featureSwitch';
import { hudLean } from '../hud/hudLeanState';
import { barShare } from '../level/levelRules';
import { levelEarned, levelNow, levelXp } from '../level/levelState';
import type { ScenePieces } from '../sceneHosts';
import { LivesPlate } from '../glasshud/LivesPlate';
import { glassOn } from '../../../ui/glass/glassOn';
import { LeanGold } from './LeanGold';
import { LevelRing } from './LevelRing';
import { LEAN_GOLD_ON, LEAN_GOLD_PARAM, LEVEL_RING_ON, LEVEL_RING_PARAM } from './hudtruth.data';

/** What the scene shows that the ring steps aside for. */
export interface TruthView {
  readonly mode: 'play' | 'results';
  readonly bossUp: boolean;
  readonly bursting: boolean;
  readonly finished: boolean;
}

export class HudTruth {
  private readonly _gold: LeanGold | LivesPlate | null;
  private readonly _ring: LevelRing | null;

  constructor(
    private readonly _p: ScenePieces,
    private readonly _muzzle: () => { x: number; y: number },
  ) {
    const lean = hudLean();
    const Gold = glassOn() ? LivesPlate : LeanGold;
    this._gold = lean && featureOn(LEAN_GOLD_PARAM, LEAN_GOLD_ON) ? new Gold(_p.scene) : null;
    this._ring =
      lean && featureOn(LEVEL_RING_PARAM, LEVEL_RING_ON) ? new LevelRing(_p.scene) : null;
  }

  /** True when there is anything to step (the lean HUD, with a switch on). */
  get any(): boolean {
    return this._gold !== null || this._ring !== null;
  }

  update(dtMs: number, v: TruthView): void {
    const p = this._p;
    const playing = v.mode === 'play' && !v.finished;
    this._gold?.update(dtMs, p.state.gold, playing);
    if (!this._ring) return;
    const taken = v.bossUp || v.bursting || p.state.coldOpenHolds || (p.cage()?.active ?? false);
    const level = levelNow();
    this._ring.update(
      dtMs,
      this._muzzle(),
      barShare(level, levelXp()),
      level,
      levelEarned() > level,
      playing && !taken,
    );
  }

  destroy(): void {
    this._gold?.destroy();
    this._ring?.destroy();
  }
}
