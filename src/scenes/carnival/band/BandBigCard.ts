/**
 * The big card of one freed singer, over the grid: turning rays in its rarity's colour, the card
 * springing out of the tile that was tapped, its picture large on a spotlight, its name, the instrument
 * it plays on a round plate, its gems and a bolt with its power counting up. A shiny one wears the gold
 * star and a sheen crossing it now and then. A tap on the picture makes it hop; a tap anywhere else, the
 * cross or ESC puts it away.
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { formatCount } from '../../../utils/formatCount';
import { loadPictures } from '../../../utils/onDemandArt';
import { textStyle } from '../../../utils/typography';
import { COVER_HEIGHT, COVER_LEFT, COVER_TOP, COVER_WIDTH } from '../../../utils/view';
import { PICK_BOLT, PICK_SPARK, PICK_SPOT } from '../pick/pickArt';
import { LAUNCHER_RAYS, bakeLauncherRays } from '../prize/prizeArt';
import { singerPicture } from '../win/winKeys';
import { BANDPOWER_ON } from '../bandpower/bandpower.data';
import { perkChip } from '../bandpower/LineupBar';
import { ENCORE_ON } from '../encore/encore.data';
import { encoreIcon } from '../encore/encoreArt';
import { BAND_LOOK, RARITY_GEMS } from './band.data';
import {
  BAND_PLATE,
  BAND_SHEEN,
  BAND_STAR,
  PLATE_RADIUS,
  bakeBandCard,
  bandCardKeys,
} from './bandArt';
import type { BandCard } from './bandRules';
import { bandColours, fitPicture, gemRow } from './BandTile';

const RIM_PX = 10;
const NAME_MAX_PX = 46;
const NAME_MIN_PX = 24;
const RAY_ALPHA = 0.26;

export class BandBigCard {
  private readonly _root: Phaser.GameObjects.Container;
  private readonly _dim: Phaser.GameObjects.Rectangle;
  private readonly _rays: Phaser.GameObjects.Image;
  private readonly _pic: Phaser.GameObjects.Image;
  private readonly _sheen: Phaser.GameObjects.Image | null = null;
  private readonly _mask: Phaser.GameObjects.Graphics | null = null;
  private readonly _box: number;
  private _closing = false;
  private _t = -BAND_LOOK.bigInMs;
  private readonly _w: number;

  constructor(
    private readonly _scene: Phaser.Scene,
    c: BandCard,
    at: { readonly x: number; readonly y: number; readonly w: number; readonly h: number },
    from: { readonly x: number; readonly y: number },
    private readonly _onClosed: () => void,
  ) {
    const s = _scene;
    const { w, h } = at;
    this._w = w;
    bakeBandCard(s, w, h);
    bakeLauncherRays(s);
    const k = bandCardKeys(w, h);
    const { rim, shine } = bandColours(c.rarity);
    const depth = BAND_LOOK.depth.big;
    this._dim = s.add
      .rectangle(COVER_LEFT, COVER_TOP, COVER_WIDTH, COVER_HEIGHT, COLOUR.ink, 0.8)
      .setOrigin(0)
      .setDepth(depth)
      .setAlpha(0)
      .setInteractive();
    this._dim.on('pointerup', () => this.close());
    this._rays = s.add
      .image(at.x, at.y, LAUNCHER_RAYS)
      .setDepth(depth)
      .setTint(shine)
      .setAlpha(0)
      .setScale((BAKED_SCALE * Math.max(w, h) * 1.5) / 220);
    this._root = s.add.container(at.x, at.y).setDepth(depth);
    this._box = Math.min(w - 56, h * 0.6, h - 280);
    const picY = -h / 2 + RIM_PX + 22 + this._box / 2;
    const spot = s.add
      .image(0, picY, PICK_SPOT)
      .setTint(shine)
      .setAlpha(0.6)
      .setScale((BAKED_SCALE * this._box * 1.15) / 260);
    this._pic = s.add.image(0, picY, PICK_SPOT).setAlpha(0);
    const card = s.add.container(0, 0, [
      s.add.image(0, 0, k.glow).setScale(BAKED_SCALE).setTint(shine),
      s.add.image(0, 0, k.rim).setScale(BAKED_SCALE).setTint(rim),
      s.add.image(0, 0, k.face).setScale(BAKED_SCALE),
      spot,
      this._pic,
    ]);
    this._root.add(card);
    // Under the picture: the name, then the gems, then the power on the card's bottom band.
    const rowY = h / 2 - RIM_PX - 37;
    const gemY = rowY - 62;
    const nameY = (picY + this._box / 2 + gemY) / 2 - 4;
    this._root.add(this._name(c.name, w, nameY));
    this._root.add(gemRow(s, RARITY_GEMS[c.rarity], gemY, rim, 1.25));
    this._root.add(this._power(c.power, rowY));
    // The instrument it plays, as a badge astride the top-left corner (the star takes the other).
    this._root.add(this._instrument(c, -w / 2 + 30, -h / 2 + 30));
    if (BANDPOWER_ON)
      this._root.add(perkChip(s, c.placeId, w / 2 - 52, picY + this._box / 2 - 40, 34));
    if (BANDPOWER_ON && ENCORE_ON)
      this._root.add(encoreIcon(s, -w / 2 + 52, picY + this._box / 2 - 40, 34));
    if (c.shiny) {
      this._root.add(s.add.image(w / 2 - 30, -h / 2 + 30, BAND_STAR).setScale(BAKED_SCALE * 1.4));
      // The sheen crosses the card only: a mask the card's shape.
      this._mask = s.make.graphics({}, false);
      this._mask.fillRoundedRect(
        at.x - w / 2 + RIM_PX,
        at.y - h / 2 + RIM_PX,
        w - 2 * RIM_PX,
        h - 2 * RIM_PX,
        20,
      );
      this._sheen = s.add.image(-w, 0, BAND_SHEEN).setScale(BAKED_SCALE).setAngle(18).setAlpha(0.9);
      this._sheen.setMask(this._mask.createGeometryMask());
      this._root.add(this._sheen);
    }
    this._loadPicture(c);
    this._enter(from, at);
    this._pic.setInteractive({ useHandCursor: true }).on('pointerup', () => this._hop());
    card.setSize(w, h).setInteractive(); // swallows presses on the card so they do not close it
  }

  private _name(text: string, w: number, y: number): Phaser.GameObjects.Text {
    const t = this._scene.add
      .text(0, y, text, textStyle('displayL', COLOUR_HEX.ink, COLOUR_HEX.cloud))
      .setOrigin(0.5);
    let px = NAME_MAX_PX;
    t.setFontSize(px);
    while (t.width > w - 48 && px > NAME_MIN_PX) t.setFontSize(--px);
    if (t.width > w - 48) t.setScale((w - 48) / t.width);
    return t;
  }

  private _instrument(c: BandCard, x: number, y: number): Phaser.GameObjects.Container {
    const s = this._scene;
    const box = s.add.container(x, y, [s.add.image(0, 0, BAND_PLATE).setScale(BAKED_SCALE)]);
    const key = SPRITE_KEYS.instrumentIcon(c.instrument);
    const put = (): void => {
      if (!box.scene || !s.textures.exists(key)) return;
      const img = s.add.image(0, 0, key);
      fitPicture(img, PLATE_RADIUS * 1.5);
      box.add(img);
    };
    loadPictures(s, [{ key, path: SPRITE_KEYS.instrumentIconPath(c.instrument) }], put);
    return box;
  }

  private _power(power: number, y: number): Phaser.GameObjects.GameObject[] {
    const s = this._scene;
    const num = s.add
      .text(0, y, '0', textStyle('displayL', COLOUR_HEX.ink, COLOUR_HEX.ink))
      .setOrigin(0, 0.5);
    const bolt = s.add.image(0, y, PICK_BOLT).setScale(BAKED_SCALE * 1.2);
    const lay = (): void => {
      const total = 44 + 10 + num.width;
      bolt.setX(-total / 2 + 22);
      num.setX(-total / 2 + 54);
    };
    lay();
    s.tweens.addCounter({
      from: 0,
      to: power,
      delay: BAND_LOOK.bigInMs * 0.6,
      duration: BAND_LOOK.countMs,
      ease: 'Cubic.Out',
      onUpdate: (tw) => {
        if (!num.scene) return;
        num.setText(formatCount(Math.round(tw.getValue() ?? 0)));
        lay();
      },
    });
    return [bolt, num];
  }

  private _loadPicture(c: BandCard): void {
    const pic = singerPicture(c.placeId);
    loadPictures(this._scene, [pic], () => {
      if (!this._pic.scene || !this._scene.textures.exists(pic.key)) return;
      this._pic.setTexture(pic.key).setAlpha(1);
      fitPicture(this._pic, this._box);
    });
  }

  /** Springs out of the tile at `from` to the middle, leaning, with a puff of sparkles. */
  private _enter(from: { x: number; y: number }, at: { x: number; y: number }): void {
    const s = this._scene;
    const ms = BAND_LOOK.bigInMs;
    this._root.setPosition(from.x, from.y).setScale(0.25).setAngle(-8);
    s.tweens.add({
      targets: this._root,
      x: at.x,
      y: at.y,
      scale: 1,
      angle: 0,
      duration: ms,
      ease: 'Back.Out',
    });
    s.tweens.add({ targets: this._dim, alpha: 1, duration: ms * 0.6 });
    s.tweens.add({ targets: this._rays, alpha: RAY_ALPHA, duration: ms });
    s.time.delayedCall(ms * 0.7, () => this._burst(at.x, at.y));
  }

  private _burst(x: number, y: number): void {
    const s = this._scene;
    if (this._closing) return;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const sp = s.add
        .image(x, y, PICK_SPARK)
        .setDepth(BAND_LOOK.depth.big + 1)
        .setScale(BAKED_SCALE * 0.9);
      s.tweens.add({
        targets: sp,
        x: x + Math.cos(a) * 260,
        y: y + Math.sin(a) * 300,
        scale: 0,
        angle: 180,
        duration: 650,
        ease: 'Cubic.Out',
        onComplete: () => sp.destroy(),
      });
    }
  }

  /** The picture hops and squashes, as if it heard its name. */
  private _hop(): void {
    const s = this._scene;
    const base = this._pic.scale;
    s.tweens.killTweensOf(this._pic);
    s.tweens.add({
      targets: this._pic,
      scaleX: base * 1.12,
      scaleY: base * 0.9,
      duration: 90,
      yoyo: true,
      ease: 'Quad.Out',
      onComplete: () => this._pic.setScale(base),
    });
  }

  /** Each frame: the rays turn, the sheen crosses now and then. */
  update(dtMs: number): void {
    this._t += dtMs;
    this._rays.rotation += (BAND_LOOK.raySpin * dtMs) / 1000;
    if (this._sheen) {
      const p = this._t < 0 ? 2 : (this._t % BAND_LOOK.sheenEveryMs) / BAND_LOOK.sheenMs;
      const w = this._w;
      this._sheen.setX(-w + Math.min(1, p) * w * 2).setVisible(p < 1);
    }
  }

  get open(): boolean {
    return !this._closing;
  }

  /** Puts it away (shrinks and fades), then tells the screen. */
  close(): void {
    if (this._closing) return;
    this._closing = true;
    const s = this._scene;
    s.tweens.add({ targets: [this._dim, this._rays], alpha: 0, duration: 200 });
    s.tweens.add({
      targets: this._root,
      scale: 0.6,
      alpha: 0,
      duration: 200,
      ease: 'Quad.In',
      onComplete: () => {
        this.destroy();
        this._onClosed();
      },
    });
  }

  destroy(): void {
    this._dim.destroy();
    this._rays.destroy();
    this._root.destroy();
    this._mask?.destroy();
  }
}
