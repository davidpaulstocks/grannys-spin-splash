/** The carnival's painted Granny Spin Splash coins, baked once at the canvas's density; the generic baked coin stays as the fallback. */

import type Phaser from 'phaser';

import { bakePaintedCoin, bakeSpinFrames, coinLoaded } from '../../../ui/coinArt';
import { textureIsLive } from '../../../utils/bake';
import { ART } from '../carnivalArt';

/** Half sizes of the baked squares, logical px (the old drawn coin was 18). */
const HALF = { coin: 18, stack: 26, heap: 32, mini: 12, hud: 18 } as const;

export interface CoinSet {
  /** True when the painted pictures are in use. */
  painted: boolean;
  /** The spin: coin, turn, edge, turn. */
  frames: readonly string[];
  stack: string;
  heap: string;
  mini: string;
  /** The counter's coin. */
  hud: string;
}

function one(
  scene: Phaser.Scene,
  key: string,
  name: 'coin_stack' | 'coin_heap' | 'coin_mini' | 'coin',
  half: number,
  fallback: string,
): string {
  if (textureIsLive(scene, key)) return key;
  return bakePaintedCoin(scene, key, name, half) ? key : fallback;
}

/** Bakes the painted coins that are loaded (idempotent); everything else falls back to the generic coin or spark. */
export function bakeCarnivalCoins(scene: Phaser.Scene): CoinSet {
  const ready = coinLoaded(scene, 'coin');
  const spin = ready ? bakeSpinFrames(scene, 'carn_pc', HALF.coin) : null;
  const frames = spin ?? [ART.coin, ART.coin, ART.coin, ART.coin];
  return {
    painted: !!spin,
    frames,
    stack: one(scene, 'carn_pc_stack', 'coin_stack', HALF.stack, ART.coin),
    heap: one(scene, 'carn_pc_heap', 'coin_heap', HALF.heap, ART.coin),
    mini: one(scene, 'carn_pc_mini', 'coin_mini', HALF.mini, ART.spark),
    hud: one(scene, 'carn_pc_hud', 'coin', HALF.hud, ART.coin),
  };
}
