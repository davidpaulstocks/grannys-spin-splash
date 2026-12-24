/**
 * The present the player splurges on (docs/CARNIVAL_ECONOMY_LOOP_STRATEGY.md section 4): a wrapped box
 * in Cloud with a ribbon and bow in the tier's colour drops in where the launcher will be held up. A
 * white label on its front shows the launcher's own picture in colour (it is the known next launcher,
 * never a mystery box), and its price hangs from it on a big gold tag. Each piece of gold that lands
 * jiggles and swells it and counts the tag down; the tag is stamped paid; then it bursts open: the lid
 * and the bow fly off spinning, paper shards and confetti, the tag flies to the top of the screen and
 * the box falls away as the launcher springs out. Every picture is baked; nothing is traced per frame.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../../utils/bake';
import type { CarnivalFx } from '../../CarnivalFx';
import { TAG } from '../../purse/purse.data';
import { PriceTag } from '../../purse/PriceTag';
import { SPEND } from '../unlock.data';
import { BOX_H, BOX_W, LABEL_H, LABEL_W, LID_H, PRESENT_ART, bakePresentArt } from './presentArt';
import { dropAt, presentSwell } from './spendRules';
import { PaintedGift } from './PaintedGift';

/** A piece in flight after the burst (the lid, the bow, a shard), in the present's own px. */
interface Flier {
  readonly obj: Phaser.GameObjects.Image | Phaser.GameObjects.Container;
  vx: number;
  vy: number;
  spin: number;
}

const GRAVITY = 2000;
const JIGGLE = 0.06;

export class Present {
  private readonly _root: Phaser.GameObjects.Container;
  private readonly _body: Phaser.GameObjects.Container;
  private readonly _lid: Phaser.GameObjects.Container;
  private readonly _bow: Phaser.GameObjects.Image;
  private readonly _ribbons: Phaser.GameObjects.Image[];
  private readonly _pic: Phaser.GameObjects.Image;
  private readonly _shards: Phaser.GameObjects.Image[];
  private readonly _tag: PriceTag;
  /** The painted present, when its pictures are in (else the drawn one shows). */
  private readonly _gift: PaintedGift;
  private readonly _drawn: Phaser.GameObjects.Image[];
  private readonly _label: Phaser.GameObjects.Image;
  private _fliers: Flier[] = [];
  private _t = -1;
  private _burstMs = -1;
  private _landed = 0;
  private _jiggleMs = Infinity;
  private _at = { x: 0, y: 0 };
  private _scale = 1;
  private _tagV = { vx: 0, vy: 0, spin: 0 };

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _fx: CarnivalFx,
  ) {
    bakePresentArt(_scene);
    const img = (key: string): Phaser.GameObjects.Image =>
      _scene.make.image({ x: 0, y: 0, key }, false).setScale(BAKED_SCALE);
    const bodyRibbon = img(PRESENT_ART.bodyRibbon);
    const lidRibbon = img(PRESENT_ART.lidRibbon);
    this._ribbons = [bodyRibbon, lidRibbon];
    this._pic = _scene.make.image({ x: 0, y: 0, key: '__DEFAULT' }, false);
    const drawnBody = img(PRESENT_ART.body);
    this._label = img(PRESENT_ART.label);
    this._body = _scene.add.container(0, 0, [drawnBody, bodyRibbon, this._label, this._pic]);
    const lidY = -BOX_H / 2 - LID_H / 2 + 8;
    this._lid = _scene.add.container(0, lidY, [img(PRESENT_ART.lid), lidRibbon]);
    this._bow = img(PRESENT_ART.bow).setPosition(0, lidY - LID_H / 2 - 18);
    this._shards = Array.from({ length: SPEND.shards }, () =>
      img(PRESENT_ART.shard).setVisible(false),
    );
    this._root = _scene.add
      .container(0, 0, [this._body, this._lid, this._bow, ...this._shards])
      .setDepth(SPEND.depth)
      .setVisible(false);
    this._gift = new PaintedGift(_scene, this._body, this._root);
    this._drawn = [drawnBody, bodyRibbon, this._bow];
    this._tag = new PriceTag(_scene);
    this._tag.box.setDepth(SPEND.depth + 1).setVisible(false);
  }

  /** Where it stands (its middle), and its top (where the shower aims), px. */
  get target(): { x: number; y: number } {
    return { x: this._at.x, y: this._at.y - (BOX_H / 2) * this._scale * 0.4 };
  }

  /** Drops in at `at`, `w` wide, ribbon and bow in `colour`, the launcher's picture `picKey` on its label, its `price` on the tag. */
  show(
    at: { x: number; y: number },
    w: number,
    colour: number,
    picKey: string,
    price: number,
  ): void {
    this._at = { x: at.x, y: at.y };
    this._scale = w / BOX_W;
    this._t = 0;
    this._burstMs = -1;
    this._landed = 0;
    this._fliers = [];
    for (const r of this._ribbons) r.setTint(colour);
    this._bow
      .setTint(colour)
      .setPosition(0, this._lid.y - LID_H / 2 - 18)
      .setRotation(0)
      .setAlpha(1);
    this._lid
      .setPosition(0, -BOX_H / 2 - LID_H / 2 + 8)
      .setRotation(0)
      .setAlpha(1);
    this._body.setAlpha(1).setScale(1).setPosition(0, 0);
    for (const s of this._shards) s.setTint(colour).setVisible(false);
    const painted = this._gift.use();
    for (const o of this._drawn) o.setVisible(!painted);
    this._lid.setVisible(!painted);
    const l = painted ? this._gift.labelAt : { x: 0, y: 0 };
    this._label.setPosition(l.x, l.y);
    this._pic.setPosition(l.x, l.y);
    if (this._scene.textures.exists(picKey)) {
      this._pic.setTexture(picKey).setVisible(true);
      const f = Math.min((LABEL_W - 18) / this._pic.width, (LABEL_H - 16) / this._pic.height);
      this._pic.setScale(f);
    } else this._pic.setVisible(false);
    this._root.setVisible(true);
    this._tag.reset();
    this._tag.setValue(price);
    this._tag.box.setVisible(true).setRotation(SPEND.tilt).setAlpha(1);
    this._place();
  }

  /** A piece of gold has landed: the present jiggles and swells, the tag reads `left`. */
  land(left: number): void {
    this._landed++;
    this._jiggleMs = 0;
    this._tag.setValue(left);
  }

  /** The tag reads 0 and is stamped paid. */
  paid(): void {
    this._tag.setValue(0);
    this._tag.stampPaid();
  }

  /** It bursts open: the lid, the bow, the shards and the tag fly; the box falls away. */
  burst(): void {
    this._burstMs = 0;
    const s = this._scale;
    const top = { x: this._at.x, y: this._at.y - (BOX_H / 2) * s };
    this._gift.burst();
    this._fliers = this._gift.on
      ? [{ obj: this._gift.lid, vx: (Math.random() - 0.5) * 300, vy: -1250, spin: -5 }]
      : [
          { obj: this._lid, vx: -260 - Math.random() * 120, vy: -1100, spin: -9 },
          { obj: this._bow, vx: 320 + Math.random() * 120, vy: -1300, spin: 11 },
        ];
    this._shards.forEach((sh, i) => {
      const a = -Math.PI / 2 + (i - (this._shards.length - 1) / 2) * 0.5;
      sh.setVisible(true)
        .setPosition(0, -BOX_H / 2)
        .setRotation(i);
      this._fliers.push({
        obj: sh,
        vx: Math.cos(a) * 900,
        vy: Math.sin(a) * 900,
        spin: 12 - i * 4,
      });
    });
    this._tagV = { vx: (Math.random() - 0.5) * 300, vy: -1500, spin: 7 };
    this._fx.confetti(top.x, top.y, SPEND.confetti);
    this._fx.ring(top.x, top.y, 2.4);
  }

  /** Gone at once. */
  hide(): void {
    this._root.setVisible(false);
    this._tag.box.setVisible(false);
    this._t = -1;
  }

  /** One frame, real ms. */
  update(dtMs: number): void {
    if (this._t < 0) return;
    this._t += dtMs;
    this._jiggleMs += dtMs;
    if (this._burstMs < 0) {
      this._place();
      return this._tag.update(dtMs, SPEND.stampMs);
    }
    this._burstMs += dtMs;
    const dt = dtMs / 1000;
    for (const f of this._fliers) {
      f.vy += GRAVITY * dt;
      f.obj.x += (f.vx * dt) / this._scale;
      f.obj.y += (f.vy * dt) / this._scale;
      f.obj.rotation += f.spin * dt;
    }
    const k = this._burstMs / SPEND.lidFlyMs;
    for (const f of this._fliers) f.obj.setAlpha(Math.max(0, 1 - k * k));
    const b = Math.min(1, this._burstMs / 260);
    this._body
      .setAlpha(1 - b)
      .setScale(1 + 0.15 * b, 1 - 0.5 * b)
      .setY((BOX_H / 2) * 0.5 * b);
    const tag = this._tag.box;
    this._tagV.vy += GRAVITY * 0.25 * dt;
    tag.x += this._tagV.vx * dt;
    tag.y += this._tagV.vy * dt;
    tag.rotation += this._tagV.spin * dt;
    tag.setAlpha(Math.max(0, 1 - this._burstMs / SPEND.tagFlyMs));
    if (this._burstMs >= Math.max(SPEND.lidFlyMs, SPEND.tagFlyMs)) this.hide();
  }

  /** Before the burst: the drop, the jiggle and the swell, and the tag hanging under it. */
  private _place(): void {
    const d = dropAt(this._t);
    const j = this._jiggleMs < SPEND.jiggleMs ? JIGGLE * (1 - this._jiggleMs / SPEND.jiggleMs) : 0;
    const sw = presentSwell(this._landed) * this._scale;
    this._root
      .setPosition(this._at.x, this._at.y + d.dy)
      .setScale(sw * d.sx * (1 + j), sw * d.sy * (1 - j));
    const s = SPEND.tagScale;
    this._tag.box
      .setPosition(
        this._at.x + 6,
        this._at.y + d.dy + (BOX_H / 2) * sw * d.sy + (TAG.hPx / 2 + 4) * s,
      )
      .setScale(s);
  }

  destroy(): void {
    this._tag.destroy();
    this._root.destroy();
  }
}
