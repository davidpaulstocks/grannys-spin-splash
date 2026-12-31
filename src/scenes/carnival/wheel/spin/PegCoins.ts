/**
 * The coins a hard pull knocks off the pegs: one a peg through the fast part of the spin, each flying to
 * the purse in the top corner, whose figure climbs as they land. The gold was banked as the wheel was let
 * go (`powerPay.ts`); this only shows it. With reduced motion the purse counts up and nothing flies.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphicsRect } from '../../../../utils/bake';
import { COLOUR_HEX } from '../../../../utils/colour';
import { bakeCarnivalCoins } from '../../coins/carnCoinArt';
import { moneyText } from '../../purse/purseRules';
import { RollingNumber } from '../../purse/RollingNumber';
import type { Screen } from '../upliftRules';
import { coinsFor, coinTimes, hurriedTimes, purseShown } from './powerRules';
import { WHEEL_LOOK } from '../wheel.data';
import { PEG_COINS } from './spin.data';
import type { SpinRun } from './SpinRun';

const PLATE = 'spin-purse-plate';
const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

interface CoinThrow {
  /** The clock when the wheel was let go, and when each coin leaves after it. */
  readonly at: number;
  readonly times: readonly number[];
  /** The purse before and after. */
  readonly from: number;
  readonly to: number;
}

export class PegCoins {
  readonly root: Phaser.GameObjects.Container;
  private readonly _purse: Phaser.GameObjects.Container;
  private readonly _icon: Phaser.GameObjects.Image;
  private readonly _iconScale: number;
  private readonly _num: RollingNumber;
  private readonly _coins: Phaser.GameObjects.Image[];
  private _t: CoinThrow | null = null;
  private _landed = 0;
  private _landedAt = -1e9;
  private _last = 0;

  /** `peg`: where they leave from; `fly`: false only counts. */
  constructor(
    scene: Phaser.Scene,
    s: Screen,
    private readonly _peg: { readonly x: number; readonly y: number },
    private readonly _lite: boolean,
    private readonly _fly: boolean,
  ) {
    const art = bakeCarnivalCoins(scene);
    const p = PEG_COINS.purse;
    this.root = scene.add.container(0, 0);
    this._icon = scene.add.image(0, 0, art.hud);
    this._iconScale = p.coinPx / Math.max(1, this._icon.width);
    this._icon.setScale(this._iconScale);
    this._num = new RollingNumber(scene, 'displayM', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink);
    this._num.box.setX(p.coinPx / 2 + 8);
    // A dark pill behind them, as the streak's stars have, so the figure reads on the curtain's lights.
    bakeGraphicsRect(scene, PLATE, p.plateW / 2 + 2, p.plateH / 2 + 2, (g) => {
      g.fillStyle(WHEEL_LOOK.inkColour, 0.72);
      g.fillRoundedRect(-p.plateW / 2, -p.plateH / 2, p.plateW, p.plateH, p.plateH / 2);
    });
    const plate = scene.add.image((p.plateW - p.coinPx) / 2 - 8, 0, PLATE).setScale(BAKED_SCALE);
    this._purse = scene.add
      .container(s.left + p.inset + p.coinPx / 2, s.top + p.topPx, [
        plate,
        this._icon,
        this._num.box,
      ])
      .setVisible(false);
    this._coins = Array.from({ length: _fly ? coinsFor(1, _lite) : 0 }, () =>
      scene.add
        .image(0, 0, art.frames[0] ?? art.hud)
        .setScale(BAKED_SCALE * PEG_COINS.scale)
        .setVisible(false),
    );
    // The coins go in behind the figure, never over it.
    this.root.add([...this._coins, this._purse]);
  }

  /** For the dev checks. */
  get debug(): { landed: number; of: number } {
    return { landed: this._landed, of: this._t?.times.length ?? 0 };
  }

  /** The wheel was let go, and the purse went `from` one figure `to` another. */
  release(run: SpinRun, paid: { readonly from: number; readonly to: number }): void {
    const times = coinTimes(run.pegs, run.plan?.ms ?? 0, coinsFor(run.charge, this._lite));
    if (times.length === 0) return;
    this._t = { at: run.spunAt, times, ...paid };
    this._last = run.spunAt;
    this._num.set(moneyText(paid.from));
    this._purse.setVisible(true).setAlpha(0);
  }

  /** The wheel is hurried: whatever is still on the pegs comes off now. */
  hurry(ms: number): void {
    if (this._t) this._t = { ...this._t, times: hurriedTimes(this._t.times, ms - this._t.at) };
  }

  update(ms: number): void {
    const t = this._t;
    if (!t) return;
    const into = ms - t.at;
    let landed = 0;
    t.times.forEach((from, i) => {
      const k = (into - from) / PEG_COINS.flyMs;
      if (k >= 1) landed++;
      this._place(this._coins[i], k, i);
    });
    if (landed > this._landed) {
      this._landed = landed;
      this._landedAt = ms;
      this._num.set(moneyText(purseShown(t.from, t.to, landed, t.times.length)));
    }
    this._num.update(ms - this._last);
    this._last = ms;
    const pop = this._fly ? 0.3 * clamp01(1 - (ms - this._landedAt) / PEG_COINS.purse.popMs) : 0;
    this._icon.setScale(this._iconScale * (1 + pop));
    this._purse.setAlpha(clamp01(into / PEG_COINS.purse.inMs));
  }

  /** Coin `i`, `k` of its way from the pegs to the purse. */
  private _place(c: Phaser.GameObjects.Image | undefined, k: number, i: number): void {
    c?.setVisible(k > 0 && k < 1);
    if (!c || k <= 0 || k >= 1) return;
    const go = k * k * (3 - 2 * k);
    // Off the wheel to alternate sides first, then to the purse.
    const out = Math.sin(k * Math.PI);
    c.setPosition(
      this._peg.x + (this._purse.x - this._peg.x) * go + out * (i % 2 === 0 ? 40 : 110),
      this._peg.y + (this._purse.y - this._peg.y) * go - out * PEG_COINS.arcPx,
    )
      .setRotation(k * 5)
      .setScale(BAKED_SCALE * PEG_COINS.scale * (1 - 0.35 * go));
  }
}
