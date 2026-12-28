/**
 * The creatures' shadows, pooled: a soft dark close behind each one, and under a creature that lands
 * on a painted floor a small contact shadow at its feet. Nothing is drawn far from the body it
 * belongs to, up in the sky, or in the blaster's band.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { view } from '../../../utils/view';
import type { CarnivalTarget } from '../CarnivalTarget';
import { SHADOW } from './depth.data';
import { contactShadow, haloFor, hasFloor, type Field } from './shadowRules';
import { SoftShadows } from './softShadow';

const CONTACT_KEY = 'depth_contact_shadow';
type Img = Phaser.GameObjects.Image;

export class ShadowLayer {
  private readonly _halo: Img[] = [];
  private readonly _contact: Img[] = [];
  private readonly _soft: SoftShadows;
  private _n = 0;
  private _floored = false;

  constructor(private readonly _scene: Phaser.Scene) {
    this._soft = new SoftShadows(_scene);
    bakeGraphics(_scene, CONTACT_KEY, SHADOW.halfPx, (g) => {
      const rings = 14;
      for (let i = 0; i < rings; i++) {
        g.fillStyle(SHADOW.colour, 0.13);
        g.fillCircle(0, 0, SHADOW.halfPx * (1 - i / rings) * 0.96);
      }
    });
  }

  /** How many are drawn now: [soft ones, contact ones]. */
  get shown(): [number, number] {
    const n = (l: Img[]): number => l.filter((s) => s.visible).length;
    return [n(this._halo), n(this._contact)];
  }

  /** A new frame in world `placeId`. */
  begin(placeId: string): void {
    this._n = 0;
    this._soft.frame();
    this._floored = hasFloor(placeId, view.portrait);
  }

  /** The shadows of `t` as its picture (texture `key`) is drawn now. */
  add(t: CarnivalTarget, key: string, f: Field): void {
    if (this._n >= SHADOW.max) return;
    const i = this._n++;
    const img = t.image;
    const halo = (this._halo[i] ??= this._make(SHADOW.haloDepth));
    const contact = (this._contact[i] ??= this._make(SHADOW.contactDepth));
    const h = haloFor(img.y, t.size, f, t.isBoss);
    const soft = h.alpha > 0 ? this._soft.of(key, t.isBoss ? SHADOW.boss.fine : 1) : null;
    halo.setVisible(!!soft);
    if (soft) {
      if (halo.texture.key !== soft.key) halo.setTexture(soft.key);
      halo
        .setFlipX(img.flipX)
        .setPosition(img.x + h.dx, img.y + h.dy)
        .setScale(img.scaleX * soft.scale, img.scaleY * soft.scale)
        .setRotation(img.rotation)
        .setAlpha(h.alpha * img.alpha);
    }
    const lands = this._floored && t.state === 'live' && t.def.behaviour === 'bounce';
    const c = lands ? contactShadow(img.y, t.size, f) : null;
    contact.setVisible(!!c);
    if (c)
      contact
        .setPosition(img.x + c.dx, c.y)
        .setScale(
          (BAKED_SCALE * c.width) / (2 * SHADOW.halfPx),
          (BAKED_SCALE * c.height) / (2 * SHADOW.halfPx),
        )
        .setAlpha(c.alpha * img.alpha);
  }

  /** Puts away what this frame did not use. */
  end(): void {
    for (let i = this._n; i < this._halo.length; i++) {
      this._halo[i]?.setVisible(false);
      this._contact[i]?.setVisible(false);
    }
  }

  hide(): void {
    this._n = 0;
    this.end();
  }

  private _make(depth: number): Img {
    return this._scene.add.image(0, 0, CONTACT_KEY).setDepth(depth).setVisible(false);
  }

  destroy(): void {
    for (const s of [...this._halo, ...this._contact]) s.destroy();
    this._soft.destroy();
  }
}
