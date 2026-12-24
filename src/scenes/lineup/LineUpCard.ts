/**
 * One launcher in the Line-Up's carousel: a big square card framed in its rarity's colour (the only
 * sign of rarity: no dots, no numbers). Owned: the picture in full colour, a Mint Green tick when it
 * is in her hands. The next one: a dark shape that fills with colour from the bottom as its gold
 * comes in, and the gold bar along the card's foot. The rest: a dark shape with a padlock.
 */

import type Phaser from 'phaser';

import { rarityColour } from '../../ui/gunRarity';
import { BAKED_SCALE } from '../../utils/bake';
import { COLOUR, shade } from '../../utils/colour';
import { rowOf } from '../carnival/launchers/catalogRules';
import { LAUNCHER_RAYS } from '../carnival/prize/prizeArt';
import { pictureKey } from './lineUpArt';
import { wearTick } from '../carnival/progress/tickSticker';
import { BAR, CARD_KEY, CARD_PX } from './lineUpCardArt';
import type { CardPose } from './lineUpLayout';
import type { LineUpEntry } from './lineUpState';

/** A silhouette's colour: readable on the dimmed world and on the card's face. */
const SHADOW_TINT = 0x4a4f72;
/** The picture fits in this share of the card (less when the gold bar takes the foot). */
const PIC_SHARE = 0.8;
const PIC_SHARE_NEXT = 0.66;
const LOCKED_SHADE = 0.55;

export class LineUpCard {
  readonly box: Phaser.GameObjects.Container;
  private readonly _rays: Phaser.GameObjects.Image;
  private _key: string | null = null;
  private _big = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    readonly index: number,
    private _e: LineUpEntry,
  ) {
    this.box = _scene.add.container(0, 0).setDepth(20);
    this._rays = _scene.add.image(0, 0, LAUNCHER_RAYS).setScale(BAKED_SCALE * 1.15);
    this.build(_e, false);
  }

  /** The tier colour. */
  get colour(): number {
    const row = rowOf(this._e.id);
    return row ? rarityColour(row.rarity) : COLOUR.softSlate;
  }

  /** (Re)builds the card for `e`; `big` asks for the big picture (the card in the middle). */
  build(e: LineUpEntry, big: boolean): void {
    this._e = e;
    const key = pictureKey(this._scene, e.id, big);
    this._key = key;
    this._big = big;
    const keep = this._rays;
    this.box.remove(keep);
    this.box.removeAll(true);
    const add = (k: string): Phaser.GameObjects.Image =>
      this._scene.add.image(0, 0, k).setScale(BAKED_SCALE);
    const colour = this.colour;
    const locked = e.state === 'locked';
    this._rays
      .setTint(colour)
      .setAlpha(locked ? 0 : 0.8)
      .setVisible(big && !locked);
    this.box.add([
      this._rays,
      add(CARD_KEY.back),
      add(CARD_KEY.frame).setTint(locked ? shade(colour, LOCKED_SHADE) : colour),
      add(CARD_KEY.face).setTint(locked ? 0xb9bccf : COLOUR.cloud),
    ]);
    if (key) this._picture(key, e);
    if (locked) this.box.add(add(CARD_KEY.lock).setPosition(0, key ? 30 : 0));
    if (e.state === 'next') this._bar(e.fill);
    if (e.equipped && e.state === 'owned')
    {
      const tick = add(CARD_KEY.tick).setPosition(CARD_PX / 2 - 34, -CARD_PX / 2 + 34);
      wearTick(tick, CARD_KEY.tick, BAKED_SCALE);
      this.box.add(tick);
    }
  }

  /** Whether the picture shown is not yet the best one loaded (a big one has arrived). */
  stale(big: boolean): boolean {
    return big !== this._big || pictureKey(this._scene, this._e.id, big) !== this._key;
  }

  private _picture(key: string, e: LineUpEntry): void {
    const share = e.state === 'next' ? PIC_SHARE_NEXT : PIC_SHARE;
    const y = e.state === 'next' ? -26 : 0;
    const make = (): Phaser.GameObjects.Image => {
      const img = this._scene.add.image(0, y, key);
      img.setScale((CARD_PX * share) / Math.max(img.width, img.height));
      return img;
    };
    const main = make();
    this.box.add(main);
    if (e.state === 'owned') return;
    main.setTintFill(SHADOW_TINT);
    if (e.state !== 'next' || e.fill <= 0) return;
    // Colour floods up from the bottom to the share of its price saved.
    const colour = make();
    const h = colour.height * e.fill;
    colour.setCrop(0, colour.height - h, colour.width, h);
    this.box.add(colour);
  }

  private _bar(fill: number): void {
    const track = this._scene.add.image(0, BAR.y, CARD_KEY.track).setScale(BAKED_SCALE);
    const bar = this._scene.add
      .image(-BAR.w / 2, BAR.y, CARD_KEY.fill)
      .setOrigin(0, 0.5)
      .setScale(BAKED_SCALE);
    const k = Math.max(0.08, Math.min(1, fill));
    bar.setCrop(0, 0, bar.frame.realWidth * k, bar.frame.realHeight);
    this.box.add([track, bar]);
  }

  /** Stands the card at `pose` for a big card of side `size`. */
  place(pose: CardPose, size: number): void {
    this.box
      .setPosition(pose.x, pose.y)
      .setScale((size * pose.scale) / CARD_PX)
      .setAlpha(pose.alpha)
      .setDepth(pose.depth);
    this.box.setVisible(pose.alpha > 0.01);
  }

  /** The rays turn slowly behind the card in the middle. */
  spin(dtMs: number): void {
    if (this._rays.visible) this._rays.angle += dtMs * 0.02;
  }

  destroy(): void {
    this.box.destroy();
  }
}
