/**
 * The gold count-up at a villain's fall (no words, only digits and icons): as his chest lands a plate
 * swells in over the wall with a big gold number that counts up from 0, fast then slowing, a coin note
 * of the band's key on each step (climbing the scale), coins flying from the chest to the purse as it
 * counts (the purse and the next launcher's bar rise with it). Then a row for each part that earned
 * something pops in (a heart, a bullseye, a chain, a stopwatch, each with its "+N") and the number climbs
 * by it; it ends on a stamp: the number swells, a ring and confetti, a stamp sound. A press (or a throw)
 * jumps it to the total at once. It never runs past 2.2 s, inside the 2.6 s the villain takes to fall.
 */

import type Phaser from 'phaser';

import { lightFx } from '../../../systems/lightFx';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { formatCount } from '../../../utils/formatCount';
import { view } from '../../../utils/view';
import { bossBarLayout } from '../bossBarRules';
import type { ExtrasHost } from '../CarnivalExtras';
import { bakeCarnivalCoins } from '../coins/carnCoinArt';
import { stickerNote } from '../progress/stickers/stickerSound';
import { RollingNumber } from '../purse/RollingNumber';
import { winSound } from '../win/winSound';
import { COUNT, COUNT_LOOK, PART_ORDER, type PayoutPart } from './payout.data';
import { PAYOUT_ART, PLATE_HALF, ROW_HALF, bakePayoutArt, partIcon } from './payoutArt';
import type { SpillFeed } from './payoutLink';
import {
  countTimeline,
  shownAt,
  stepsLanded,
  type CountTimeline,
  type PayoutPlan,
} from './payoutRules';

interface Row {
  readonly part: PayoutPart;
  readonly box: Phaser.GameObjects.Container;
  readonly num: RollingNumber;
  readonly atMs: number;
  shown: boolean;
}

const NUMBER_CHARS = 9;
const COIN_PX = 50;

export class CountUp {
  private readonly _tl: CountTimeline;
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _num: RollingNumber;
  private readonly _coin: Phaser.GameObjects.Image;
  private readonly _rows: Row[] = [];
  private _t = 0;
  private _landed = 0;
  private _stamped = false;
  private _skipped = false;
  private _end: number;
  private _shots: number;
  private readonly _onDown = (): void => this.skip();

  constructor(
    private readonly _h: ExtrasHost,
    private readonly _plan: PayoutPlan,
    private readonly _spill: SpillFeed,
  ) {
    const scene = _h.scene;
    bakePayoutArt(scene);
    this._tl = countTimeline(_plan);
    this._end = this._tl.endMs;
    const b = _h.pieces.bounds();
    const ceiling = bossBarLayout(view.left, view.right, view.top, view.portrait).rimBottom;
    const cx = (b.left + b.right) / 2;
    const cy = Math.max(
      ceiling + PLATE_HALF.h * COUNT_LOOK.stampSwell + 20,
      b.top + (b.bottom - b.top) * COUNT_LOOK.numberAt[view.portrait ? 'portrait' : 'landscape'],
    );
    this._box = scene.add.container(cx, cy).setDepth(COUNT_LOOK.depth).setVisible(false);
    const plate = scene.make.image({ x: 0, y: 0, key: PAYOUT_ART.plate }, false);
    const coin = scene.make.image({ x: 0, y: 0, key: bakeCarnivalCoins(scene).hud }, false);
    this._coin = coin.setScale(COIN_PX / Math.max(1, coin.height));
    this._num = new RollingNumber(scene, 'displayXL', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink);
    this._box.add([plate.setScale(BAKED_SCALE), coin, this._num.box]);
    this._layNumber(0);
    this._buildRows();
    this._shots = _h.fire.shots;
    scene.input.on('pointerdown', this._onDown);
  }

  private _buildRows(): void {
    const scene = this._h.scene;
    const steps = this._tl.steps.filter((s) => s.part !== 'base');
    const cols = view.portrait ? 2 : 4;
    const cellW = ROW_HALF.w * 2 + 12;
    steps.forEach((s, i) => {
      const part = s.part as PayoutPart;
      const col = i % cols;
      const row = Math.floor(i / cols);
      const inRow = Math.min(cols, steps.length - row * cols);
      const x = (col - (inRow - 1) / 2) * cellW;
      const y = COUNT_LOOK.rowGapPx + row * COUNT_LOOK.rowStepPx * 1.1;
      const box = scene.add.container(x, y).setVisible(false);
      const back = scene.make
        .image({ x: 0, y: 0, key: PAYOUT_ART.row }, false)
        .setScale(BAKED_SCALE);
      const icon = scene.make.image({ x: -ROW_HALF.w + 30, y: 0, key: partIcon(part) }, false);
      icon.setScale(COUNT_LOOK.iconPx / Math.max(1, icon.height));
      const num = new RollingNumber(scene, 'displayM', COLOUR_HEX.cloud, COLOUR_HEX.ink);
      num.set(`+${formatCount(this._plan.parts[part], 7)}`);
      num.box.setPosition(-ROW_HALF.w + 58, 0);
      box.add([back, icon, num.box]);
      this._box.add(box);
      this._rows.push({ part, box, num, atMs: s.atMs, shown: false });
    });
    this._rows.sort((a, b) => PART_ORDER.indexOf(a.part) - PART_ORDER.indexOf(b.part));
  }

  /** The number shows `value`, centred with its coin. */
  private _layNumber(value: number): void {
    this._num.set(formatCount(value, NUMBER_CHARS));
    const w = this._num.width + COIN_PX + 10;
    const left = -w / 2;
    this._coin.setPosition(left + COIN_PX / 2, 0);
    this._num.box.setPosition(left + COIN_PX + 10, 0);
  }

  /** For the dev checks. */
  get debug(): Record<string, unknown> {
    return {
      t: Math.round(this._t),
      shown: shownAt(this._tl, this._t),
      total: this._plan.total,
      ratio: Math.round(this._plan.ratio * 1000) / 1000,
      parts: this._plan.parts,
      base: this._plan.base,
      stamped: this._stamped,
      skipped: this._skipped,
      endMs: Math.round(this._end),
    };
  }

  /** Jumps to the total at once (the stamp lands now). */
  skip(): void {
    if (this._skipped || this._stamped || this._t < COUNT.inAtMs) return;
    this._skipped = true;
    this._landed = this._tl.steps.length;
    this._t = Math.max(this._t, this._tl.stampMs);
    this._end = this._t + COUNT.holdMs * 0.6 + COUNT.fadeMs;
  }

  /** Per frame (`dtMs` real ms); true when it is over. */
  update(dtMs: number): boolean {
    this._t += dtMs;
    if (this._h.fire.shots > this._shots) {
      this._shots = this._h.fire.shots;
      this.skip();
    }
    const t = this._t;
    const tl = this._tl;
    if (t < COUNT.inAtMs) return false;
    const k = Math.min(1, (t - COUNT.inAtMs) / COUNT.inMs);
    this._box.setVisible(true);
    const shown = shownAt(tl, t);
    this._layNumber(shown);
    this._num.update(dtMs);
    this._spill.release(this._plan.total > 0 ? shown / this._plan.total : 1);
    const landed = stepsLanded(tl, t);
    while (this._landed < landed) this._step(this._landed++);
    for (const r of this._rows) {
      if (!r.shown && t >= r.atMs - 60) {
        r.shown = true;
        r.box.setVisible(true).setScale(0.4);
        this._h.scene.tweens.add({ targets: r.box, scale: 1, duration: 180, ease: 'Back.Out' });
      }
      r.num.update(dtMs);
    }
    if (!this._stamped && t >= tl.stampMs) this._stamp();
    const fadeAt = this._end - COUNT.fadeMs;
    const alpha = t < fadeAt ? 1 : Math.max(0, 1 - (t - fadeAt) / COUNT.fadeMs);
    const swell = this._stamped
      ? 1 + (COUNT_LOOK.stampSwell - 1) * Math.max(0, 1 - (t - tl.stampMs) / 220)
      : 1;
    this._box.setAlpha(alpha).setScale((0.6 + 0.4 * k) * swell);
    return t >= this._end;
  }

  /** A step of the count lands: a coin note a step higher, and coins from the chest to the purse. */
  private _step(i: number): void {
    if (this._skipped) return;
    stickerNote(1 + Math.min(7, i));
    const at = this._spill.land;
    const n = lightFx() ? COUNT_LOOK.stepCoinsLow : COUNT_LOOK.stepCoins;
    this._h.fx.coins(at.x, at.y - 30, n);
  }

  private _stamp(): void {
    this._stamped = true;
    this._spill.release(1);
    this._layNumber(this._plan.total);
    const fx = this._h.fx;
    fx.ring(this._box.x, this._box.y, 2.6, COLOUR.sunnyGold);
    if (!lightFx()) {
      fx.ring(this._box.x, this._box.y, 1.6, COLOUR.cloud);
      fx.confetti(this._box.x, this._box.y, 18);
    }
    fx.kick(false);
    winSound.stamp();
    console.info(`[payout] total=${this._plan.total} ratio=${this._plan.ratio.toFixed(3)}`);
  }

  destroy(): void {
    this._h.scene.input.off('pointerdown', this._onDown);
    this._spill.release(1);
    this._num.destroy();
    for (const r of this._rows) r.num.destroy();
    this._box.destroy();
  }
}
