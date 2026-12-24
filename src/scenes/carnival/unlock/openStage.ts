/** The prize's stage for an opening (`UnlockMoment`): where it hangs, its beats by rank, its depth. */

import type Phaser from 'phaser';

import { view } from '../../../utils/view';
import { hudBottom } from '../hud/hudLayout';
import { launcherPictureWanted } from '../launchers/art/launcherLook';
import { playLineFor } from '../playArea';
import type { PrizeStage } from '../prize/prizeStage';
import type { ScenePieces } from '../sceneHosts';
import type { Opening } from './ReadyGate';
import { saveManager } from '../../../systems/SaveManager';
import { CARNIVAL_LADDER, isOpener } from '../launchers/catalogRules';
import { OPEN } from './unlock.data';
import { openSpot, pouchSpot } from './unlockPlace';
import { isBigMoment, type UnlockFeel } from './unlockRules';

/** `isBigMoment` for launcher `id`, from the save as it is just after the purchase. */
export function bigMoment(id: string): boolean {
  const owned = saveManager.load().unlockedGuns.filter((g) => CARNIVAL_LADDER.includes(g)).length;
  return isBigMoment(isOpener(id), owned);
}

/** The HUD's lowest edge and the play line for the view now. */
export function fieldNow(): { hudBottom: number; playLine: number } {
  return {
    hudBottom: hudBottom(view),
    playLine: playLineFor(view.top, view.height, view.portrait),
  };
}

/** The picture's height as a share of its width (the picture it is shown in, `launcherLook.ts`, when it is in). */
export function pictureAspect(scene: Phaser.Scene, id: string): number {
  const key = launcherPictureWanted(id, 'card').key;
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
    : pouchSpot(view, field, aspect, weak);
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
