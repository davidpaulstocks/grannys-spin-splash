/**
 * The band, lined up on the ground above Granny's launcher: the singers already freed in colour,
 * bobbing; the one just won lands among them; the next one waits as a shadow in a rattling cage and
 * the ones after it as shadows; a counter says how many of the 25 are free. Pure looks.
 */

import Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import { BAND, WIN_DEPTH, WIN_LOOK } from './win.data';
import { WIN_ART, bakeCard, CARD_LOOK } from './winArt';
import { CAGE_BACK, CAGE_FRONT, placeAt, singerPicture } from './winKeys';
import { rowFrame, rowXs, type WinLayout } from './winLayout';
import type { RowSlot } from './winRules';

interface Figure {
  readonly slot: RowSlot;
  readonly img: Phaser.GameObjects.Image;
  readonly x: number;
  readonly base: number;
  readonly cage: Phaser.GameObjects.Image[];
}

const CAGE_GROW = 1.22;
const RATTLE_EVERY_MS = 1100;
const RATTLE_MS = 380;
const HOP_MS = 340;
const HOP_PX = 24;
const SLIDE_PX = 46;
/** Each singer of the roll call hops this long after the one before it. */
const ROLL_MS = 90;

export class BandRow {
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _figs: Figure[] = [];
  private readonly _count: Phaser.GameObjects.Text;
  private _landed = false;
  /** Where the singer just won stands: its feet, and its height. */
  readonly newSpot: { x: number; y: number; h: number };

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _l: WinLayout,
    plan: readonly RowSlot[],
    countBefore: number,
  ) {
    const { feetY, figureH } = _l.row;
    const xs = rowXs(_l, plan);
    this._box = _scene.add.container(0, 0).setDepth(WIN_DEPTH.row);
    const frame = rowFrame(_l, plan);
    for (const shelf of frame.shelves) {
      const rim = CARD_LOOK.rim * 2;
      const key = bakeCard(_scene, shelf.w - rim, shelf.h - rim);
      this._box.add(_scene.add.image(shelf.x, shelf.y, key).setScale(BAKED_SCALE));
    }
    let spot = { x: _l.centreX, y: feetY, h: figureH };
    plan.forEach((slot, i) => {
      const x = xs[i] ?? _l.centreX;
      this._box.add(_scene.add.image(x, feetY + 2, WIN_ART.ground).setScale(BAKED_SCALE));
      const fig = this._figure(slot, x, feetY, figureH);
      this._figs.push(fig);
      if (slot.role === 'new') spot = { x, y: feetY, h: figureH };
    });
    this.newSpot = spot;
    this._count = _scene.add
      .text(frame.counter.x, frame.counter.y, '', textStyle('displayM', '#1F2138', '#1F2138'))
      .setOrigin(0.5);
    this._box.add(this._count);
    this._setCount(countBefore);
    this._box.setVisible(false);
  }

  private _figure(slot: RowSlot, x: number, feetY: number, h: number): Figure {
    const scene = this._scene;
    const pic = singerPicture(placeAt(slot.index)).key;
    const known = scene.textures.exists(pic);
    const img = scene.add.image(x, feetY, known ? pic : WIN_ART.mystery).setOrigin(0.5, 1);
    const base = (known ? h : h * 0.82) / img.height;
    img.setScale(base);
    const cage: Phaser.GameObjects.Image[] = [];
    const shade = slot.role === 'missed' || slot.role === 'later' || slot.role === 'next';
    if (shade)
      img
        .setTintFill(COLOUR.ink)
        .setAlpha(slot.role === 'next' ? WIN_LOOK.nextAlpha : WIN_LOOK.shadeAlpha);
    if (slot.role === 'new') img.setVisible(false);
    if (
      slot.role === 'next' &&
      scene.textures.exists(CAGE_BACK) &&
      scene.textures.exists(CAGE_FRONT)
    ) {
      const back = scene.add.image(x, feetY + 4, CAGE_BACK).setOrigin(0.5, 1);
      const front = scene.add.image(x, feetY + 4, CAGE_FRONT).setOrigin(0.5, 1);
      for (const c of [back, front]) c.setScale((h * CAGE_GROW) / c.height);
      img.setScale(base * 0.8);
      this._box.add(back);
      cage.push(back, front);
    }
    this._box.add(img);
    if (cage[1]) this._box.add(cage[1]);
    return { slot, img, x, base: img.scaleX, cage };
  }

  private _setCount(n: number): void {
    this._count.setText(`${n}/${BAND.total}`);
  }

  show(): void {
    this._box.setVisible(true).setAlpha(1).setY(0);
  }

  /** The stamp: the singer just won stands in the band, and the counter ticks to `count`. */
  land(count: number): void {
    if (this._landed) return;
    this._landed = true;
    const f = this._figs.find((q) => q.slot.role === 'new');
    if (f) {
      f.img.setVisible(true);
    }
    this._setCount(count);
  }

  /** Per frame: `tMs` into the moment, `sinceStampMs` since the landing (0 before), `out` 0 to 1 as the row leaves. */
  update(tMs: number, sinceStampMs: number, out: number): void {
    const hop = this._landed ? Math.sin(Math.min(1, sinceStampMs / HOP_MS) * Math.PI) : 0;
    const squash = this._landed ? Math.max(0, 1 - sinceStampMs / 260) : 0;
    this._figs.forEach((f, i) => {
      const feet = this._l.row.feetY;
      if (f.slot.role === 'freed') {
        const bob = Math.abs(Math.sin(tMs / 300 + i * 1.3)) * 5;
        // The roll call: the band already freed hops in turn, left to right, as the new singer lands.
        const k = this._landed
          ? Math.min(1, Math.max(0, (sinceStampMs - i * ROLL_MS) / HOP_MS))
          : 0;
        f.img.setY(feet - bob - Math.sin(k * Math.PI) * HOP_PX);
      } else if (f.slot.role === 'new') {
        // It lands hard: wide and flat, then springs up.
        f.img
          .setScale(f.base * (1 + 0.28 * squash), f.base * (1 - 0.3 * squash))
          .setY(feet - hop * HOP_PX * 0.6);
      } else if (f.slot.role === 'next') {
        const cycle = tMs % RATTLE_EVERY_MS;
        const shake = cycle < RATTLE_MS ? Math.sin(tMs / 26) * 0.1 * (1 - cycle / RATTLE_MS) : 0;
        f.img.setRotation(shake * 0.6);
        for (const c of f.cage) c.setRotation(shake);
      }
    });
    const pop = this._landed ? 1 + 0.35 * Math.sin(Math.min(1, sinceStampMs / 260) * Math.PI) : 1;
    this._count.setScale(pop);
    this._box.setY(out * out * SLIDE_PX).setAlpha(1 - out);
  }

  destroy(): void {
    this._box.destroy();
  }
}
