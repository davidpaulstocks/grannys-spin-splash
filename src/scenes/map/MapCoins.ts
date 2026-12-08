/**
 * The coins to find on the map. They lie at fixed points (`coinScatter` in `walkRules.ts`) and
 * come back every time the map is opened. Walking over one collects it: it pops where it lay, a
 * copy flies to the coin pill at the top of the screen, and the scene is told so it can bank it.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../utils/bake';
import type { Point } from './mapRules';
import { COIN_KEY } from './placeArt';
import { coinsInReach, type CoinSpot } from './walkExtras';

const POP_SCALE = 1.7;
const POP_MS = 180;
const FLY_MS = 480;
/** Above the map's controls, so the flying coin is seen all the way to the pill. */
const FLY_DEPTH = 30;

export interface MapCoinsConfig {
  /** Where a point on the map is on the screen now. */
  readonly toScreen: (map: Point) => Point;
  /** Where the coin pill is on the screen. */
  readonly pill: Point;
  /** A coin was picked up. */
  readonly onCollect: (spot: CoinSpot) => void;
  /** A coin has reached the pill. */
  readonly onArrive: () => void;
}

export class MapCoins {
  private readonly _images = new Map<string, Phaser.GameObjects.Image>();
  private readonly _flying: Phaser.GameObjects.Image[] = [];

  constructor(
    private readonly _scene: Phaser.Scene,
    parent: Phaser.GameObjects.Container,
    private readonly _spots: readonly CoinSpot[],
    private readonly _config: MapCoinsConfig,
  ) {
    for (const spot of _spots) {
      const image = _scene.add.image(spot.x, spot.y, COIN_KEY).setScale(BAKED_SCALE);
      this._images.set(spot.id, image);
      parent.add(image);
    }
  }

  /** How many coins are still lying on the map. */
  get remaining(): number {
    return this._images.size;
  }

  /** Collects every coin within reach of Granny's feet. */
  update(feet: Point): void {
    const left = this._spots.filter((s) => this._images.has(s.id));
    for (const id of coinsInReach(feet, left)) {
      const spot = left.find((s) => s.id === id);
      const image = this._images.get(id);
      if (!spot || !image) continue;
      this._images.delete(id);
      this._collect(spot, image);
    }
  }

  destroy(): void {
    for (const image of this._images.values()) image.destroy();
    this._images.clear();
    for (const image of this._flying) {
      this._scene.tweens.killTweensOf(image);
      image.destroy();
    }
    this._flying.length = 0;
  }

  private _collect(spot: CoinSpot, image: Phaser.GameObjects.Image): void {
    const from = this._config.toScreen(spot);
    this._config.onCollect(spot);
    this._scene.tweens.add({
      targets: image,
      scale: BAKED_SCALE * POP_SCALE,
      alpha: 0,
      duration: POP_MS,
      onComplete: () => image.destroy(),
    });
    const flier = this._scene.add
      .image(from.x, from.y, COIN_KEY)
      .setScale(BAKED_SCALE)
      .setDepth(FLY_DEPTH);
    this._flying.push(flier);
    this._scene.tweens.add({
      targets: flier,
      x: this._config.pill.x,
      y: this._config.pill.y,
      scale: BAKED_SCALE * 0.6,
      duration: FLY_MS,
      ease: 'Quad.In',
      onComplete: () => {
        this._flying.splice(this._flying.indexOf(flier), 1);
        flier.destroy();
        this._config.onArrive();
      },
    });
  }
}
