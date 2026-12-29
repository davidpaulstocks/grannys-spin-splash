/**
 * The escalating chain stamp of the first seconds: a big gold "x2" (then x3, x4...) bursts over the end of
 * a chain with a "+N" counting up under it, then flies up and fades. Two text objects, made once and
 * reused; stepped by hand each frame (`update`, real ms), so a hit-stop or a slow-mo never strands it.
 */

import type Phaser from 'phaser';

import { formatCount } from '../../../utils/formatCount';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import { levelBadgeUp } from '../level/levelBadgeGate';
import { playBottom } from '../playArea';
import { FIRST10 } from './first10.data';
import { stampLook } from './first10Rules';

const DEPTH = 96;
const INK = '#1F2138';
const GOLD = '#FFC93C';
const CLOUD = '#F5F2E8';
const SUM_GAP_PX = 62;
/** Air kept at the view's side, px. */
const MARGIN_PX = 16;
/** How far past its size the number swells as it lands. */
const SWELL = 1.15;

const sumText = (n: number): string => `+${formatCount(Math.round(n), 6)}`;

export class First10Stamp {
  private readonly _big: Phaser.GameObjects.Text;
  private readonly _sum: Phaser.GameObjects.Text;
  private _age = -1;
  private _x = 0;
  private _y = 0;
  private _gold = 0;
  private _scale = 1;
  /** A stamp held back while a level-up's badge is up (shown the moment it has gone). */
  private _held: readonly [number, number, number, number] | null = null;

  constructor(scene: Phaser.Scene) {
    this._big = scene.add
      .text(0, 0, 'x2', textStyle('displayXL', GOLD, INK))
      .setOrigin(0.5)
      .setDepth(DEPTH)
      .setVisible(false);
    this._sum = scene.add
      .text(0, 0, '+0', textStyle('displayM', CLOUD, INK))
      .setOrigin(0.5)
      .setDepth(DEPTH)
      .setVisible(false);
  }

  /** True while a stamp is on screen. */
  get busy(): boolean {
    return this._age >= 0 || this._held !== null;
  }

  /** Shows "x`mult`" over (x, y) with "+`gold`" counting up under it (replacing any stamp still up). */
  show(x: number, y: number, mult: number, gold: number): void {
    if (levelBadgeUp()) {
      this._held = [x, y, mult, gold];
      return;
    }
    this._held = null;
    const st = FIRST10.stamp;
    this._y = Math.min(playBottom() - 140, Math.max(view.top + 170, y - st.liftPx));
    this._gold = gold;
    this._scale = st.scale * (1 + 0.1 * (mult - 2));
    this._big.setText(`x${mult}`);
    // Its widest: the number swollen, or the sum at its full count.
    this._sum.setText(sumText(gold));
    const half = Math.max(this._big.width * this._scale * SWELL, this._sum.width) / 2 + MARGIN_PX;
    this._x = Math.min(view.right - half, Math.max(view.left + half, x));
    this._age = 0;
    this.update(0);
  }

  /** One frame, `dtMs` real ms. */
  update(dtMs: number): void {
    if (this._held && !levelBadgeUp()) this.show(...this._held);
    if (this._age < 0) return;
    this._age += dtMs;
    const k = stampLook(this._age);
    if (!k) {
      this._age = -1;
      this._big.setVisible(false);
      this._sum.setVisible(false);
      return;
    }
    this._big
      .setVisible(true)
      .setPosition(this._x, this._y - k.rise)
      .setScale(this._scale * k.scale)
      .setAlpha(k.alpha);
    this._sum
      .setVisible(true)
      .setPosition(this._x, this._y + SUM_GAP_PX * this._scale * 0.7 - k.rise)
      .setAlpha(k.alpha)
      .setText(sumText(this._gold * k.count));
  }

  destroy(): void {
    this._big.destroy();
    this._sum.destroy();
  }
}
