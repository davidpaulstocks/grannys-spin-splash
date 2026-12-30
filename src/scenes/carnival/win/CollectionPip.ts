/**
 * The band in one small pip (it replaced the shelf of singers): a round plate with a freed singer's
 * face and "N/25". It pops up under the singer at the end of beat one; the singer drops into it,
 * its face fills the plate and the count ticks; it pulses once while the map card comes in, then
 * waits, and leaves as the card is flown into. Pure looks over `winRules.winFrame`.
 */

import type Phaser from 'phaser';

import { MIN_TAP } from '../../../ui/menu/menuFrame';
import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { BigNumber } from '../../../ui/glass/BigNumber';
import { glassOn } from '../../../ui/glass/glassOn';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import { bakeFace, bakePlate } from '../progress/progressArt';
import { WIN_DEPTH, WIN_LOOK } from './win.data';
import { WIN_ART, bakePill } from './winArt';
import { singerPicture } from './winKeys';
import type { Rect } from './winLayout';
import type { WinFrame } from './winRules';

const PAD = 8;
const FACE_SHARE = 0.84;
const TEXT_GAP = 10;
/** The count's size on glass. */
const COUNT_PX = 44;

export class CollectionPip {
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _face: Phaser.GameObjects.Image;
  private readonly _count: Phaser.GameObjects.Text | BigNumber;
  private readonly _faceD: number;
  private _ticked = false;
  /** Where the singer's face goes, on the screen, and how big it is. */
  readonly facePoint: { readonly x: number; readonly y: number; readonly d: number };

  constructor(
    private readonly _scene: Phaser.Scene,
    r: Rect,
    private readonly _placeId: string,
    before: number,
    private readonly _after: number,
  ) {
    this._faceD = r.h - PAD * 2;
    const fx = -r.w / 2 + PAD + this._faceD / 2;
    this.facePoint = { x: r.x + fx, y: r.y, d: this._faceD * FACE_SHARE };
    this._box = _scene.add.container(r.x, r.y).setDepth(WIN_DEPTH.pip).setVisible(false);
    this._box.add(_scene.add.image(0, 0, bakePill(_scene, r.w, r.h)).setScale(BAKED_SCALE));
    this._box.add(_scene.add.image(fx, 0, bakePlate(_scene, this._faceD)).setScale(BAKED_SCALE));
    // Before the singer lands its place is its own shadow: the slot it is about to fill.
    this._face = _scene.add.image(fx, 0, WIN_ART.mystery);
    this._setFace('shadow');
    this._box.add(this._face);
    const tx = fx + this._faceD / 2 + TEXT_GAP;
    if (glassOn()) {
      this._count = new BigNumber(_scene, { px: COUNT_PX, align: 'left' });
      this._box.add(this._count.root.setX(tx + 4));
    } else {
      this._count = _scene.add
        .text(tx, 2, '', textStyle('displayM', '#1F2138', '#1F2138'))
        .setOrigin(0, 0.5);
      this._box.add(this._count);
    }
    this._setCount(before);
  }

  private _setFace(look: 'colour' | 'shadow'): void {
    const d = this._faceD * FACE_SHARE;
    const key = bakeFace(this._scene, singerPicture(this._placeId).key, look, d);
    if (key) {
      this._face
        .setTexture(key)
        .setScale(BAKED_SCALE)
        .clearTint()
        .setAlpha(look === 'shadow' ? 0.4 : 1);
      return;
    }
    // Its picture is not in: a plain head and shoulders stands in.
    this._face
      .setTexture(WIN_ART.mystery)
      .setScale((BAKED_SCALE * d * 0.8) / 100)
      .setTint(look === 'shadow' ? COLOUR.ink : COLOUR.grannyPink)
      .setAlpha(look === 'shadow' ? 0.4 : 1);
  }

  private _setCount(n: number): void {
    const c = this._count;
    if (c instanceof BigNumber) c.set(String(n), `/${MAP_PLACES.length}`);
    else c.setText(`${n}/${MAP_PLACES.length}`);
  }

  /** The singer has landed: its face fills the plate and the count ticks. */
  tick(): void {
    if (this._ticked) return;
    this._ticked = true;
    this._setFace('colour');
    this._setCount(this._after);
  }

  /** True when (x, y) is on the pip while it is up (at least a finger's height, for the Band screen). */
  hit(x: number, y: number): boolean {
    if (!this._box.visible || this._box.alpha < 0.5) return false;
    const b = this._box.getBounds();
    const grow = Math.max(0, (MIN_TAP - b.height) / 2);
    return x >= b.x - grow && x <= b.right + grow && y >= b.y - grow && y <= b.bottom + grow;
  }

  /** Per frame. */
  update(f: WinFrame): void {
    const on = f.on.has('pip') && f.pipIn > 0;
    this._box.setVisible(on);
    if (!on) return;
    const pulse = 1 + WIN_LOOK.pipPulse * Math.sin(Math.min(1, f.pulse) * Math.PI);
    this._box
      .setScale(f.pipIn * (this._ticked ? pulse : 1))
      .setAlpha((1 - f.pipOut) * (1 - f.close));
  }

  destroy(): void {
    this._box.destroy();
  }
}
