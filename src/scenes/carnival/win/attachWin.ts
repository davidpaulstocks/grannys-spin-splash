/** Wires the end-of-place parts to a carnival scene that has just been built (called once from `announceReady`): the moment's pictures are fetched behind the play and the villain's gloat stands by. Nothing when the factor is off. */

import type Phaser from 'phaser';

import { winOn } from '../../../systems/btFactors';
import { LossGloat } from './loss/LossGloat';
import { attachWheelWorld } from '../wheel/wheelWorld';
import { attachFastWorlds } from '../fastworlds/attachFastWorlds';
import { winHost } from './winHost';
import { prefetchWinArt } from './winPrefetch';

export function attachWin(scene: Phaser.Scene): void {
  if (!winOn()) return;
  const host = winHost(scene);
  attachWheelWorld(host);
  prefetchWinArt(scene, host.placeId);
  attachFastWorlds(scene, host.placeId);
  new LossGloat(host);
}
