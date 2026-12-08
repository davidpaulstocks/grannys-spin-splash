/**
 * The coins to find on the map. They lie at fixed points (`coinScatter` in `walkRules.ts`) and
 * come back every time the map is opened. Walking over one collects it: it pops where it lay, a
 * copy flies to the coin pill at the top of the screen, and the scene is told so it can bank it.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../utils/bake';
import type { Point } from './mapRules';
import { SPRITE_KEYS } from '../../assets/keys';
import { COIN_KEY, COIN_RADIUS } from './placeArt';
import { coinsInReach, type CoinSpot } from './walkExtras';

/** The painted coin is drawn this many px across (the baked one's width, a little bigger for the picture's margin). */
const PAINTED_COIN_PX = (COIN_RADIUS + 4) * 2 * 1.3;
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
  /** The picture every coin wears (the painted one when it has loaded) and the scale that gives it its size. */
  private readonly _key: string;
  private readonly _base: number;

  constructor(
    private readonly _scene: Phaser.Scene,
    parent: Phaser.GameObjects.Container,
    private readonly _spots: readonly CoinSpot[],
    private readonly _config: MapCoinsConfig,
  ) {
    const painted = SPRITE_KEYS.mapObject('map_coin');
    const usePainted = _scene.textures.exists(painted);
    this._key = usePainted ? painted : COIN_KEY;
    this._base = usePainted
      ? PAINTED_COIN_PX / Math.max(1, _scene.textures.get(painted).getSourceImage().width)
      : BAKED_SCALE;
    for (const spot of _spots) {
      const image = _scene.add.image(spot.x, spot.y, this._key).setScale(this._base);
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
      scale: this._base * POP_SCALE,
      alpha: 0,
      duration: POP_MS,
      onComplete: () => image.destroy(),
    });
    const flier = this._scene.add
      .image(from.x, from.y, this._key)
      .setScale(this._base)
      .setDepth(FLY_DEPTH);
    this._flying.push(flier);
    this._scene.tweens.add({
      targets: flier,
      x: this._config.pill.x,
      y: this._config.pill.y,
      scale: this._base * 0.6,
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
