/**
 * The Big Win's gold: the bank as one big number at the top of the stage, climbing by all the win pays, his coins streaming
 * from where he burst to the counter with a coin note climbing on every step, a small picture for each part
 * of the pay as it lands (hearts kept, bullseyes, the longest chain, speed), and the stamp. Then it runs down
 * by what the blaster costs (`SpendLane`), its heap of gold shrinking with it. No words.
 */

import Phaser from 'phaser';

import { BAKED_SCALE } from '../../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../../utils/colour';
import { formatCount } from '../../../../utils/formatCount';
import type { CarnivalFx } from '../../CarnivalFx';
import { bakeCarnivalCoins } from '../../coins/carnCoinArt';
import { partIcon } from '../../payout/payoutArt';
import { stickerNote } from '../../progress/stickers/stickerSound';
import { RollingNumber } from '../../purse/RollingNumber';
import { LAUNCHER_RAYS } from '../../prize/prizeArt';
import { BIG_WIN_DEPTH } from './bigwinArt';
import type { BigWinLayout } from './bigwinLayout';
import type { BigWinPay } from './bigwinPay';
import {
  bankShown,
  BIG_WIN,
  clamp01,
  goldShown,
  goldSteps,
  mix,
  partMarks,
  popAt,
  through,
  type WinMarks,
} from './bigwinRules';

const CHARS = 9;
/** The heap beside the number, with nothing in the bank and at its fullest. */
const HEAP_PX = { low: 44, full: 100 } as const;
const ICON_PX = 50;
const STEP_COINS = { full: 3, lite: 1 } as const;
const STAMP = { swell: 0.4, ms: 240 } as const;
const RAYS_ALPHA = 0.4;

export class GoldLane {
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _num: RollingNumber;
  private readonly _coin: Phaser.GameObjects.Image;
  private readonly _rays: Phaser.GameObjects.Image;
  private readonly _icons: { img: Phaser.GameObjects.Image; atMs: number; scale: number }[];
  private _steps = 0;
  private _stamped = false;

  constructor(
    scene: Phaser.Scene,
    private readonly _fx: CarnivalFx,
    private readonly _l: BigWinLayout,
    private readonly _pay: BigWinPay,
    private readonly _m: WinMarks,
    private readonly _from: { readonly x: number; readonly y: number },
    private readonly _lite: boolean,
  ) {
    this._rays = scene.add
      .image(_l.gold.x, _l.gold.y, LAUNCHER_RAYS)
      .setDepth(BIG_WIN_DEPTH.gold - 1)
      .setTint(COLOUR.sunnyGold)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setVisible(false);
    this._box = scene.add
      .container(_l.gold.x, _l.gold.y)
      .setDepth(BIG_WIN_DEPTH.gold)
      .setVisible(false);
    this._coin = scene.make.image({ x: 0, y: 0, key: bakeCarnivalCoins(scene).heap }, false);
    this._num = new RollingNumber(scene, 'displayXL', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink);
    this._box.add([this._coin, this._num.box]);
    const marks = partMarks(_pay.plan);
    this._icons = marks.map((m, i) => {
      const x = _l.gold.x + (i - (marks.length - 1) / 2) * _l.iconGap;
      const img = scene.add.image(x, _l.iconsY, partIcon(m.part)).setVisible(false);
      img.setDepth(BIG_WIN_DEPTH.gold);
      return { img, atMs: m.atMs, scale: ICON_PX / Math.max(1, img.height) };
    });
  }

  get total(): number {
    return this._pay.plan.total + this._pay.extra;
  }

  /** One frame at the win's time `t`; `alpha` fades the lane out. Returns the bank it shows. */
  update(t: number, dtMs: number, alpha: number): number {
    const { start, end, plan, extra } = this._pay;
    const stampMs = this._m.stampMs;
    if (t < BIG_WIN.goldFromMs) return start;
    if (this.total <= 0 && !this._pay.blaster) return this._pay.left;
    const stamped = t >= stampMs;
    const shown = bankShown(t, this._m, this._pay, goldShown(t, plan, extra));
    this._num.set(formatCount(shown, CHARS));
    this._num.update(dtMs);
    const heap = mix(HEAP_PX.low, HEAP_PX.full, clamp01(shown / Math.max(1, end)));
    const w = this._num.width + HEAP_PX.full + 10;
    this._coin.setX((HEAP_PX.full - w) / 2).setScale(heap / Math.max(1, this._coin.height));
    this._num.box.setX(HEAP_PX.full + 10 - w / 2);
    const swell = stamped ? 1 + STAMP.swell * (1 - through(t, stampMs, STAMP.ms)) : 1;
    const pop = popAt(through(t, BIG_WIN.goldFromMs, BIG_WIN.goldInMs));
    this._box
      .setVisible(alpha > 0)
      .setAlpha(alpha)
      .setScale(this._l.gold.scale * pop * swell);
    const iconsOut = 1 - through(t, this._m.spendMs - 80, 80);
    for (const i of this._icons) {
      const k = clamp01((t - i.atMs) / 160) * iconsOut;
      i.img
        .setVisible(k > 0 && alpha > 0)
        .setAlpha(alpha)
        .setScale(i.scale * popAt(k));
    }
    this._rays
      .setVisible(stamped && alpha > 0)
      .setAlpha(RAYS_ALPHA * alpha)
      .setRotation(t / 900)
      .setScale(BAKED_SCALE * (0.7 + 0.3 * through(t, stampMs, STAMP.ms)));
    this._step(t, stamped);
    return shown;
  }

  /** A step of the count: a coin note a degree higher, and coins from where he burst to the counter. */
  private _step(t: number, stamped: boolean): void {
    if (this._stamped) return;
    const steps = goldSteps(t, this._pay.plan);
    if (steps > this._steps && !stamped) {
      this._steps = steps;
      stickerNote(Math.min(8, steps));
      const n = this._lite ? STEP_COINS.lite : STEP_COINS.full;
      this._fx.coins(this._from.x, this._from.y, n);
    }
    if (!stamped) return;
    this._stamped = true;
    this._fx.ring(this._l.gold.x, this._l.gold.y, 2.6, COLOUR.sunnyGold);
    if (!this._lite) this._fx.confetti(this._l.gold.x, this._l.gold.y, 14);
  }

  destroy(): void {
    this._num.destroy();
    this._box.destroy();
    this._rays.destroy();
    for (const i of this._icons) i.img.destroy();
  }
}
