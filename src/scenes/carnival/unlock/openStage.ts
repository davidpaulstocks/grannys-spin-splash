/** The prize's stage for an opening (`UnlockMoment`): where it hangs, its beats by rank, its depth. */

import type Phaser from 'phaser';

import { view } from '../../../utils/view';
import { hudBottom } from '../hud/hudLayout';
import { sideKey } from '../launchers/launcherDefs';
import { playLineFor } from '../playArea';
import type { PrizeStage } from '../prize/prizeStage';
import type { ScenePieces } from '../sceneHosts';
import type { Opening } from './ReadyGate';
import { OPEN } from './unlock.data';
import { openSpot, pouchSpot } from './unlockPlace';
import type { UnlockFeel } from './unlockRules';

/** The HUD's lowest edge and the play line for the view now. */
export function fieldNow(): { hudBottom: number; playLine: number } {
  return {
    hudBottom: hudBottom(view),
    playLine: playLineFor(view.top, view.height, view.portrait),
  };
}

/** The picture's height as a share of its width (the side picture's own, when it is in). */
export function pictureAspect(scene: Phaser.Scene, id: string): number {
  const key = sideKey(id);
  if (!scene.textures.exists(key)) return OPEN.aspectFallback;
  const f = scene.textures.getFrame(key);
  return f && f.width > 0 ? f.height / f.width : OPEN.aspectFallback;
}

/** The stage for launcher `id` opened by `open`, shaped by `feel`; `big` widens its rays. */
export function openStage(
  pieces: ScenePieces,
  id: string,
  open: Opening,
  feel: UnlockFeel,
  big: boolean,
): PrizeStage {
  const field = fieldNow();
  const aspect = pictureAspect(pieces.scene, id);
  const boss = pieces.boss();
  const weak = boss && boss.state === 'fight' ? boss.weakNow() : null;
  const held = open.at
    ? openSpot(open.at, view, field, aspect, weak)
    : pouchSpot(view, field, aspect);
  return {
    held,
    popMs: OPEN.popMs,
    flyAtMs: feel.flyAtMs,
    flyMs: OPEN.flyMs,
    slowMs: OPEN.slowMs,
    skipFromMs: OPEN.skipFromMs,
    depth: OPEN.depth,
    raysBelow: OPEN.raysBelow,
    raysScale: big ? OPEN.bigRaysScale : 1,
  };
}
