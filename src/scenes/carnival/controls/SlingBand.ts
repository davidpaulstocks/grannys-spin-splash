/** The sling's look: two rubber bands from the blaster to a pouch pulled back behind it, and a ring at the finger. */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphicsRect } from '../../../utils/bake';
import { bakeGraphics } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';
import { POUCH } from '../water/waterBomb.data';
import { pouchSquash } from '../water/waterBombRules';
import { WATER_ART, bakeWaterArt } from '../water/waterTextures';
import { CTL } from './controls.data';
import type { Pt } from './slingRules';

const BAR = 'ctl-bar';
const LIMIT = 'ctl-limit';
const THICK = 12;
/** Radius of the baked limit ring, px: it is scaled to the full pull. */
const LIMIT_PX = 98;

export class SlingBand {
  private readonly _bands: Phaser.GameObjects.Image[];
  private readonly _tether: Phaser.GameObjects.Image;
  private readonly _pouch: Phaser.GameObjects.Image;
  private readonly _limit: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene) {
    bakeGraphicsRect(scene, BAR, 40, 8, (g) => {
      g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-40, -7, 80, 14, 7);
      g.fillStyle(COLOUR.heatOrange, 1).fillRoundedRect(-38, -5, 76, 10, 5);
    });
    bakeWaterArt(scene);
    bakeGraphics(scene, LIMIT, 104, (g) => {
      g.lineStyle(5, COLOUR.ink, 0.5).strokeCircle(0, 0, 98);
      g.lineStyle(3, 0xffffff, 0.8).strokeCircle(0, 0, 98);
    });
    const d = CTL.dotDepth - 1;
    const mk = (key: string): Phaser.GameObjects.Image =>
      scene.add.image(0, 0, key).setScale(BAKED_SCALE).setDepth(d).setVisible(false);
    this._bands = [mk(BAR), mk(BAR)];
    this._tether = mk(BAR).setAlpha(0.45);
    this._pouch = mk(WATER_ART.bomb).setDepth(d + 1);
    this._limit = mk(LIMIT).setAlpha(0.7);
  }

  private _bar(img: Phaser.GameObjects.Image, a: Pt, b: Pt, thick: number): void {
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    img
      .setVisible(len > 1)
      .setPosition((a.x + b.x) / 2, (a.y + b.y) / 2)
      .setRotation(Math.atan2(b.y - a.y, b.x - a.x))
      .setDisplaySize(len, thick);
  }

  /** `muzzle` the blaster's tip, `anchor` where the finger went down, `finger` where it is; returns where the water balloon hangs in the pouch. */
  show(
    muzzle: Pt,
    anchor: Pt,
    finger: Pt,
    angle: number,
    power: number,
    fraction: number,
    full: number,
    tint: number,
    ms: number,
  ): Pt {
    const ux = Math.cos(angle);
    const uy = Math.sin(angle);
    const back = 18 + fraction * CTL.pouchBackPx;
    const pouch = { x: muzzle.x - ux * back, y: muzzle.y - uy * back };
    const side = { x: -uy * CTL.bandSpreadPx, y: ux * CTL.bandSpreadPx };
    this._bar(
      this._bands[0] as Phaser.GameObjects.Image,
      { x: muzzle.x + side.x, y: muzzle.y + side.y },
      pouch,
      THICK,
    );
    this._bar(
      this._bands[1] as Phaser.GameObjects.Image,
      { x: muzzle.x - side.x, y: muzzle.y - side.y },
      pouch,
      THICK,
    );
    this._bar(this._tether, anchor, finger, 6);
    // A water balloon, stretched along the pull and wobbling more the harder it is pulled.
    const maxed = power >= 0.98;
    const q = pouchSquash(ms, power);
    const s = BAKED_SCALE * (POUCH.baseScale + POUCH.powerScale * power);
    this._pouch
      .setVisible(true)
      .setPosition(pouch.x, pouch.y)
      .setRotation(angle)
      .setScale(s * q.along, s * q.across)
      .setTint(maxed ? shade(tint, 1.25) : tint);
    this._limit
      .setVisible(true)
      .setPosition(anchor.x, anchor.y)
      .setScale((BAKED_SCALE * full) / LIMIT_PX);
    return pouch;
  }

  hide(): void {
    for (const b of this._bands) b.setVisible(false);
    this._tether.setVisible(false);
    this._pouch.setVisible(false);
    this._limit.setVisible(false);
  }

  destroy(): void {
    for (const b of this._bands) b.destroy();
    this._tether.destroy();
    this._pouch.destroy();
    this._limit.destroy();
  }
}
