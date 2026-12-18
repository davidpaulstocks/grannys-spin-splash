/**
 * The painted Granny Spin Splash coin (public/sprites/ui/coin/, cut by tools/cut-coin.py): the coin,
 * its half-turn and edge (the spin), a small one, a stack and a heap. They load with the Concert
 * (`queueUiArt`). Everything shown during play is baked once into a texture at the canvas's density
 * (never a live Graphics); every user keeps its drawn, baked stand-in for a picture not loaded.
 */

import Phaser from 'phaser';

import { RENDER_SCALE } from '../config';
import { bakeGraphics, textureIsLive } from '../utils/bake';

/** The picture names, as cut. */
export type CoinName =
  | 'coin'
  | 'coin_turn'
  | 'coin_edge'
  | 'coin_stack'
  | 'coin_heap'
  | 'coin_mini';

const NAMES: readonly CoinName[] = [
  'coin',
  'coin_turn',
  'coin_edge',
  'coin_stack',
  'coin_heap',
  'coin_mini',
];
/** How much of a baked box's height the painted coin fills (the drawn coin leaves a small margin). */
const FIT_SHARE = 0.94;
/** The spin: coin, turn, edge, turn. */
const SPIN_NAMES: readonly CoinName[] = ['coin', 'coin_turn', 'coin_edge'];
const SPIN_ORDER: readonly number[] = [0, 1, 2, 1];

/** The texture key of a painted coin picture. */
export function coinTextureKey(name: CoinName): string {
  return `ui-coin-${name}`;
}

/** Queues every coin picture not yet loaded; call from a scene's preload. */
export function queueCoinArt(scene: Phaser.Scene): void {
  for (const name of NAMES) {
    const key = coinTextureKey(name);
    if (!scene.textures.exists(key)) scene.load.image(key, `sprites/ui/coin/${name}.webp`);
  }
}

/** True when the painted picture is loaded and alive. */
export function coinLoaded(scene: Phaser.Scene, name: CoinName): boolean {
  return textureIsLive(scene, coinTextureKey(name));
}

/**
 * Draws painted picture `name` into texture `key`: a square reaching `halfSize` logical px each way,
 * at the canvas's density, the picture fitted by height and centred. False when it is not loaded.
 */
export function bakePaintedCoin(
  scene: Phaser.Scene,
  key: string,
  name: CoinName,
  halfSize: number,
): boolean {
  if (!coinLoaded(scene, name)) return false;
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const side = Math.ceil(halfSize * 2 * RENDER_SCALE);
  const texture = scene.textures.createCanvas(key, side, side);
  if (!texture) return false;
  const source = scene.textures.get(coinTextureKey(name)).getSourceImage() as CanvasImageSource & {
    width: number;
    height: number;
  };
  const h = side * FIT_SHARE;
  const w = h * (source.width / source.height);
  const ctx = texture.getContext();
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, (side - w) / 2, (side - h) / 2, w, h);
  texture.refresh();
  return true;
}

/** Bakes `key` from the painted `name` when loaded, else with `fallback`; does nothing if `key` is live. */
export function bakeCoinOr(
  scene: Phaser.Scene,
  key: string,
  name: CoinName,
  halfSize: number,
  fallback: (g: Phaser.GameObjects.Graphics) => void,
): void {
  if (textureIsLive(scene, key)) return;
  if (bakePaintedCoin(scene, key, name, halfSize)) return;
  bakeGraphics(scene, key, halfSize, fallback);
}

/**
 * The four baked spin frames (coin, turn, edge, turn) for `prefix`, or null when the pictures are
 * not loaded (the caller then keeps one still coin).
 */
export function bakeSpinFrames(
  scene: Phaser.Scene,
  prefix: string,
  halfSize: number,
): readonly string[] | null {
  if (!SPIN_NAMES.every((name) => coinLoaded(scene, name))) return null;
  const keys = SPIN_NAMES.map((_name, i) => `${prefix}-${i}`);
  SPIN_NAMES.forEach((name, i) => {
    const key = keys[i];
    if (key && !textureIsLive(scene, key)) bakePaintedCoin(scene, key, name, halfSize);
  });
  return SPIN_ORDER.map((i) => keys[i] ?? '');
}

/** A painted picture `size` logical px tall, centred on (0, 0), or null when it is not loaded (a menu icon). */
export function paintedCoin(
  scene: Phaser.Scene,
  name: CoinName,
  size: number,
): Phaser.GameObjects.Image | null {
  if (!coinLoaded(scene, name)) return null;
  const image = scene.add.image(0, 0, coinTextureKey(name));
  return image.setScale(size / image.height);
}
