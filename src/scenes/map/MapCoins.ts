/**
 * The coins to find on the map: what the places already passed pay out (`mapCoinRules.ts`). The
 * painted coin is drawn big, with a soft gold glow, and bobs slowly. Walking over one collects it:
 * it pops where it lay with its amount ("+450"), a copy flies to the coin pill at the top of the
 * screen, and the scene is told so it can bank it (and, when the bank then reaches the next
 * blaster, let the BUY offer rise).
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { BAKED_SCALE, addBaked, bakeGraphics } from '../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../utils/colour';
import { formatCount } from '../../utils/formatCount';
import { textStyle } from '../../utils/typography';
import type { Point } from './mapRules';
import { COIN_KEY, COIN_RADIUS } from './placeArt';
import { coinsInReach, type CoinSpot } from './walkExtras';

/** The painted coin is drawn this many px across: 1.4 times what it was (the baked one's width, with a margin for the picture). */
const PAINTED_COIN_PX = (COIN_RADIUS + 4) * 2 * 1.3 * 1.4;
const POP_SCALE = 1.7;
const POP_MS = 180;
const FLY_MS = 480;
/** Above the map's controls, so the flying coin is seen all the way to the pill. */
const FLY_DEPTH = 30;
/** The soft glow behind a coin: its radius as a multiple of the coin's, and its strongest and faintest opacity as it breathes. */
const GLOW_KEY = 'map-coin-glow';
const GLOW_RADIUS_PX = 70;
const GLOW_HIGH = 0.55;
const GLOW_LOW = 0.25;
/** The slow bob: px up and down, ms a cycle, and the stagger between coins. */
const BOB_PX = 6;
const BOB_MS = 1500;
const BOB_STAGGER_MS = 260;
/** The "+N" rises this far and lasts this long over the coin. */
const AMOUNT_RISE_PX = 70;
const AMOUNT_MS = 900;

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
  private readonly _items = new Map<string, Phaser.GameObjects.Container>();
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
      : (BAKED_SCALE * PAINTED_COIN_PX) / ((COIN_RADIUS + 4) * 2);
    bakeGraphics(_scene, GLOW_KEY, GLOW_RADIUS_PX, (g) => {
      for (let i = 4; i >= 1; i--) {
        g.fillStyle(COLOUR.sunnyGold, 0.12);
        g.fillCircle(0, 0, (GLOW_RADIUS_PX * i) / 4);
      }
    });
    _spots.forEach((spot, i) => {
      const glow = addBaked(_scene, GLOW_KEY).setAlpha(GLOW_LOW);
      const coin = _scene.add.image(0, 0, this._key).setScale(this._base);
      const item = _scene.add.container(spot.x, spot.y, [glow, coin]);
      parent.add(item);
      this._items.set(spot.id, item);
      const delay = i * BOB_STAGGER_MS;
      _scene.tweens.add({
        targets: item,
        y: spot.y - BOB_PX,
        duration: BOB_MS,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.InOut',
        delay,
      });
      _scene.tweens.add({
        targets: glow,
        alpha: GLOW_HIGH,
        duration: BOB_MS,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.InOut',
        delay,
      });
    });
  }

  /** How many coins are still lying on the map. */
  get remaining(): number {
    return this._items.size;
  }

  /** Collects every coin within reach of Granny's feet. */
  update(feet: Point): void {
    const left = this._spots.filter((s) => this._items.has(s.id));
    for (const id of coinsInReach(feet, left)) {
      const spot = left.find((s) => s.id === id);
      const item = this._items.get(id);
      if (!spot || !item) continue;
      this._items.delete(id);
      this._collect(spot, item);
    }
  }

  destroy(): void {
    for (const item of this._items.values()) {
      this._scene.tweens.killTweensOf(item.list);
      this._scene.tweens.killTweensOf(item);
      item.destroy();
    }
    this._items.clear();
    for (const image of this._flying) {
      this._scene.tweens.killTweensOf(image);
      image.destroy();
    }
    this._flying.length = 0;
  }

  private _collect(spot: CoinSpot, item: Phaser.GameObjects.Container): void {
    const from = this._config.toScreen({ x: spot.x, y: spot.y });
    this._config.onCollect(spot);
    this._scene.tweens.killTweensOf(item);
    this._scene.tweens.killTweensOf(item.list);
    this._scene.tweens.add({
      targets: item,
      scale: POP_SCALE,
      alpha: 0,
      duration: POP_MS,
      onComplete: () => item.destroy(),
    });
    const amount = this._scene.add
      .text(
        from.x,
        from.y - this._base * 40,
        `+${formatCount(spot.value)}`,
        textStyle('displayM', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink),
      )
      .setOrigin(0.5)
      .setDepth(FLY_DEPTH);
    this._scene.tweens.add({
      targets: amount,
      y: amount.y - AMOUNT_RISE_PX,
      alpha: 0,
      duration: AMOUNT_MS,
      ease: 'Quad.Out',
      onComplete: () => amount.destroy(),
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
