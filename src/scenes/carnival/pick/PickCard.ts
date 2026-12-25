/**
 * One of the pick's two cards: a glow and rim in the launcher's rarity colour, its painted picture big
 * on a spotlight, its name, and a bolt with its POWER and green chevrons for how far it beats the one in
 * her hands (one chevron, or two for the stronger card). Every shape is baked (`pickArt.ts`). It springs
 * in leaning, bobs while it waits, sinks while pressed, and either swells and flies to her hands or breaks.
 */

import Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import { formatCount } from '../../../utils/formatCount';
import type { HudRect } from '../hud/hudLayout';
import { launcherDef } from '../launchers/launcherDefs';
import { nextPictureKey } from '../shop/nextPicture';
import { rarityColour } from '../../../ui/gunRarity';
import { GLOW_PAD, PICK_BOLT, PICK_CHEVRON, PICK_SPOT, bakePickArt, cardKeys } from './pickArt';
import { PICK } from './pick.data';
import { chestSeam } from '../chest/chestSeam';

const NAME_MAX_PX = 40;
const NAME_MIN_PX = 22;

export class PickCard {
  readonly root: Phaser.GameObjects.Container;
  readonly colour: number;
  /** The glow's and rays' colour: the rarity's, but gold for a common (grey would read as dull). */
  readonly shine: number;
  private readonly _glow: Phaser.GameObjects.Image;
  private readonly _flash: Phaser.GameObjects.Image;
  private readonly _frame: Phaser.GameObjects.GameObject[] = [];
  private readonly _pic: Phaser.GameObjects.Image;
  private readonly _box: number;
  private _pressed = false;
  private _settled = false;
  /** The card's resting centre (it bobs about it). */
  readonly cx: number;
  readonly cy: number;

  constructor(
    private readonly _scene: Phaser.Scene,
    readonly id: string,
    rect: HudRect,
    private readonly _side: 0 | 1,
    heldPower: number,
  ) {
    const s = _scene;
    const { w, h } = rect;
    this.cx = rect.x + w / 2;
    this.cy = rect.y + h / 2;
    bakePickArt(s, w, h);
    const k = cardKeys(w, h);
    const def = launcherDef(id);
    this.colour = def ? rarityColour(def.rarity) : COLOUR.sunnyGold;
    this.shine = this.colour === COLOUR.softSlate ? COLOUR.sunnyGold : this.colour;
    this.root = s.add.container(this.cx, this.cy);
    this._glow = s.add.image(0, 0, k.glow).setScale(BAKED_SCALE).setTint(this.shine);
    const rim = s.add.image(0, 0, k.rim).setScale(BAKED_SCALE).setTint(this.colour);
    const face = s.add.image(0, 0, k.face).setScale(BAKED_SCALE);
    this._box = Math.min(w - 44, h * 0.6);
    const picY = -h / 2 + 22 + this._box / 2;
    const spot = s.add.image(0, picY, PICK_SPOT).setTint(this.shine).setAlpha(0.55);
    spot.setScale((BAKED_SCALE * this._box * 1.05) / 260);
    this._pic = s.add.image(0, picY, nextPictureKey(s, id));
    this._fit();
    const name = this._name(def?.name ?? '', w, h);
    const power = this._power(def?.powerRating ?? 0, heldPower, h);
    this._flash = s.add.image(0, 0, k.rim).setScale(BAKED_SCALE).setAlpha(0);
    this._frame.push(rim, face, spot, name, ...power);
    this.root.add([this._glow, rim, face, this._flash, spot, this._pic, name, ...power]);
    // A picture still being fetched is swapped in as it lands.
    s.load.on(Phaser.Loader.Events.FILE_COMPLETE, this._swap);
    this._enter();
  }

  private readonly _swap = (): void => {
    if (!this._pic.scene) return;
    const key = nextPictureKey(this._scene, this.id);
    if (key !== this._pic.texture.key) {
      this._pic.setTexture(key);
      this._fit();
    }
  };

  private _fit(): void {
    const p = this._pic;
    p.setScale(this._box / Math.max(1, p.width, p.height));
  }

  private _name(text: string, w: number, h: number): Phaser.GameObjects.Text {
    const t = this._scene.add
      .text(0, h / 2 - 96, text, textStyle('displayM', COLOUR_HEX.ink, COLOUR_HEX.cloud))
      .setOrigin(0.5, 0.5);
    // As big as fits on one line, never smaller than readable.
    let px = NAME_MAX_PX;
    t.setFontSize(px);
    while (t.width > w - 32 && px > NAME_MIN_PX) t.setFontSize(--px);
    if (t.width > w - 32) t.setScale((w - 32) / t.width);
    return t;
  }

  private _power(power: number, held: number, h: number): Phaser.GameObjects.GameObject[] {
    const s = this._scene;
    const y = h / 2 - 42;
    const num = s.add
      .text(0, y, formatCount(power), textStyle('displayM', COLOUR_HEX.ink, COLOUR_HEX.ink))
      .setOrigin(0.5, 0.5);
    const chevrons = power > held ? (this._side === 1 ? 2 : 1) : 0;
    const chevW = 30;
    const total = 40 + num.width + 10 + chevrons * chevW;
    let x = -total / 2;
    const bolt = s.add.image(x + 18, y, PICK_BOLT).setScale(BAKED_SCALE);
    x += 40;
    num.setX(x + num.width / 2);
    x += num.width + 10;
    const out: Phaser.GameObjects.GameObject[] = [bolt, num];
    for (let i = 0; i < chevrons; i++) {
      out.push(s.add.image(x + chevW / 2 + i * chevW, y, PICK_CHEVRON).setScale(BAKED_SCALE));
    }
    return out;
  }

  /** Springs in from below, small and leaning, then settles leaning a hair. */
  private _enter(): void {
    const tilt = this._side === 0 ? -1 : 1;
    this.root
      .setScale(0.2)
      .setRotation(tilt * PICK.enterTilt)
      .setAlpha(0);
    const from = chestSeam.cardsFrom; // out of the villain's chest (`chest/`), else from below
    this.root.y = from ? from.y : this.cy + 80;
    if (from) this.root.setPosition(from.x, from.y).setScale(0.08);
    this._scene.tweens.add({
      targets: this.root,
      scale: 1,
      x: this.cx,
      y: this.cy,
      alpha: 1,
      rotation: tilt * PICK.restTilt,
      delay: this._side * PICK.staggerMs,
      duration: PICK.enterMs,
      ease: 'Back.Out',
      onComplete: () => (this._settled = true),
    });
  }

  /** Each frame while waiting: the bob, the glow's breath, and the sink while pressed. */
  idle(tMs: number): void {
    if (!this._settled) return;
    const ph = (tMs / 1000) * PICK.bobHz * Math.PI * 2 + this._side * 2.1;
    this.root.y = this.cy + Math.sin(ph) * PICK.bobPx;
    this._glow.setAlpha(0.75 + 0.25 * Math.sin(ph * 1.7));
    const want = this._pressed ? PICK.pressScale : 1;
    this.root.setScale(this.root.scale + (want - this.root.scale) * 0.35);
  }

  /** Shows the card held down (or let go). */
  press(on: boolean): void {
    this._pressed = on;
  }

  /** The chosen card: swells and flashes, then flies to `to` shrinking as its frame melts away. */
  choose(
    to: () => { x: number; y: number },
    onFly: () => void,
    onLand: (at: { x: number; y: number }) => void,
  ): void {
    const s = this._scene;
    this._settled = false;
    s.tweens.killTweensOf(this.root);
    this._flash.setAlpha(0.9).setTint(0xffffff);
    s.tweens.add({ targets: this._flash, alpha: 0, duration: PICK.swellMs * 2 });
    s.tweens.add({
      targets: this.root,
      scale: PICK.swellScale,
      rotation: 0,
      duration: PICK.swellMs,
      ease: 'Back.Out',
      onComplete: () => {
        onFly();
        const from = { x: this.root.x, y: this.root.y };
        const end = to();
        s.tweens.add({
          targets: [...this._frame, this._glow],
          alpha: 0,
          duration: PICK.flyMs * 0.7,
        });
        s.tweens.addCounter({
          from: 0,
          to: 1,
          duration: PICK.flyMs,
          ease: 'Sine.In',
          onUpdate: (tw) => {
            const k = tw.getValue() ?? 0;
            this.root.setPosition(
              from.x + (end.x - from.x) * k,
              from.y + (end.y - from.y) * k - Math.sin(k * Math.PI) * 60,
            );
            this.root.setScale(PICK.swellScale + (PICK.flyEndScale - PICK.swellScale) * k);
            this.root.setRotation(Math.sin(k * Math.PI) * -0.4 * (this._side === 0 ? -1 : 1));
          },
          onComplete: () => onLand(end),
        });
      },
    });
  }

  /** The glow's reach, for the shards and sparkles placed around it. */
  get halfSize(): { w: number; h: number } {
    const b = this._glow.getBounds();
    return { w: b.width / 2 - GLOW_PAD, h: b.height / 2 - GLOW_PAD };
  }

  destroy(): void {
    this._scene.load.off(Phaser.Loader.Events.FILE_COMPLETE, this._swap);
    this.root.destroy();
  }
}
