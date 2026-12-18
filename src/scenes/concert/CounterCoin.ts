/**
 * The painted coin beside the Concert's bank number: it stands at the number's left edge and gives a
 * quick squash 'pop' each time the bank rises (a baked picture, scaled by a pure rule, no tween).
 */

import type Phaser from 'phaser';

import { bakeCoinOr } from '../../ui/coinArt';
import { popScale, shouldPop } from '../../ui/coinSpinRules';
import { drawCoinIcon } from '../../ui/icons';
import { addBaked, BAKED_SCALE } from '../../utils/bake';
import { COLOUR, shade } from '../../utils/colour';

const KEY = 'concert-counter-coin';
/** The coin's drawn half-size and the gap between it and the number, logical px. */
const HALF = 26;
const GAP = 8;
const RIM_SHADE = 0.72;
/** The drawn stand-in's rim, px. */
const RIM_PX = 3;

export class CounterCoin {
  private readonly _image: Phaser.GameObjects.Image;
  private _last = -1;
  private _popAge = Number.POSITIVE_INFINITY;
  private _sincePop = Number.POSITIVE_INFINITY;
  private _width = -1;

  constructor(
    scene: Phaser.Scene,
    private readonly _counter: Phaser.GameObjects.Text,
    depth: number,
  ) {
    bakeCoinOr(scene, KEY, 'coin', HALF, (g) => {
      drawCoinIcon(g, HALF - RIM_PX, COLOUR.ink, COLOUR.ink);
      drawCoinIcon(g, HALF - RIM_PX * 2, COLOUR.sunnyGold, shade(COLOUR.sunnyGold, RIM_SHADE));
    });
    this._image = addBaked(scene, KEY).setDepth(depth);
    this._place();
  }

  /** One frame: `coins` is the bank now; a rise starts a pop. */
  update(deltaMs: number, coins: number): void {
    this._sincePop += deltaMs;
    if (this._last >= 0 && shouldPop(this._last, coins, this._sincePop)) {
      this._popAge = 0;
      this._sincePop = 0;
    }
    this._last = coins;
    if (this._counter.width !== this._width) this._place();
    if (this._popAge < Number.POSITIVE_INFINITY) {
      this._popAge += deltaMs;
      const s = popScale(this._popAge);
      this._image.setScale(BAKED_SCALE * s.x, BAKED_SCALE * s.y);
      if (s.x === 1 && s.y === 1) this._popAge = Number.POSITIVE_INFINITY;
    }
  }

  private _place(): void {
    this._width = this._counter.width;
    this._image.setPosition(
      this._counter.x - this._width / 2 - GAP - this._image.displayWidth / 2,
      this._counter.y,
    );
  }
}
