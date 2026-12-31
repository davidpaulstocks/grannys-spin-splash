/** The world cards and the big names both wheels are made of (`WheelDeck`, `LiteWheel`): the picture in its frame with the name on a plate, and the pointer's name at the top, each made once. */

import type Phaser from 'phaser';

import { WORLD_DEFS } from '../../../../entities/world/world.data';
import { worldThumbKey } from '../../../../entities/world/worldBackgrounds';
import { BAKED_SCALE } from '../../../../utils/bake';
import { COLOUR_HEX } from '../../../../utils/colour';
import { textStyle, TYPE_SCALE } from '../../../../utils/typography';
import { ALL_WORLDS } from '../chooser';
import { bakePlateKey, bakeWhite } from '../upliftArt';
import { placeholderColour, type Screen, type WheelLayout } from '../upliftRules';
import { WHEEL_PICTURES } from '../wheel.data';
import { painted } from '../wheelArt';

/** A world's name as the wheel shows it. */
export const worldLabel = (id: string): string => WORLD_DEFS.find((w) => w.id === id)?.name ?? id;

/** Painted frame borders (source px) for the nine-slice. */
const FRAME_EDGE = 84;
const GOLD_EDGE = 108;
const FRAME_SCALE = 0.36;

export interface DeckCard {
  readonly cont: Phaser.GameObjects.Container;
  readonly pic: Phaser.GameObjects.Image;
  readonly frame: Phaser.GameObjects.NineSlice | null;
  readonly plate: Phaser.GameObjects.Image;
  readonly name: Phaser.GameObjects.Text;
  readonly gold: boolean;
  shown: string;
  swaps: number;
  /** Out of sight at the last frame. */
  out: boolean;
}

export class DeckParts {
  private readonly _banners = new Map<string, Phaser.GameObjects.Text>();
  private readonly _white: string;

  /** `root` carries the names at the top. */
  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _screen: Screen,
    private readonly _l: WheelLayout,
    private readonly _root: Phaser.GameObjects.Container,
  ) {
    this._white = bakeWhite(_scene);
  }

  /** Shows world `id` on a card (a plain tint when the small picture is not in yet). */
  show(c: DeckCard, id: string): void {
    c.shown = id;
    this._setPic(c.pic, id);
    c.name.setText(worldLabel(id));
    this._fit(c.name, this._l.cardW * 0.88);
  }

  private _setPic(pic: Phaser.GameObjects.Image, id: string): void {
    const key = worldThumbKey(this._scene, id);
    if (key) pic.setTexture(key).clearTint();
    else pic.setTexture(this._white).setTint(placeholderColour(id));
    pic.setDisplaySize(this._l.cardW, this._l.cardH);
  }

  /** The light on a card: full under the pointer, else `rest` (`whole`: its frame and plate too). */
  light(c: DeckCard, lit: boolean, rest: number, whole: boolean): void {
    const has = !!worldThumbKey(this._scene, c.shown);
    const tint = lit ? 0xffffff : rest;
    c.pic.setTint(has ? tint : placeholderColour(c.shown));
    if (!whole) return;
    c.frame?.setTint(tint);
    c.plate.setTint(tint);
  }

  card(id: string, gold: boolean): DeckCard {
    const scene = this._scene;
    const l = this._l;
    const cont = scene.add.container(0, 0);
    const pic = scene.add.image(0, -l.plateH / 2, this._white);
    this._setPic(pic, id);
    const edge = gold ? GOLD_EDGE : FRAME_EDGE;
    const f = gold ? FRAME_SCALE * 1.25 : FRAME_SCALE;
    const frame = painted(scene, gold ? 'segGold' : 'segFrame')
      ? scene.add.nineslice(
          0,
          -l.plateH / 2,
          gold ? WHEEL_PICTURES.segGold.key : WHEEL_PICTURES.segFrame.key,
          undefined,
          l.cardW / f + 2 * edge,
          l.cardH / f + 2 * edge,
          edge,
          edge,
          edge,
          edge,
        )
      : null;
    frame?.setScale(f);
    const plate = scene.add
      .image(0, l.cardH / 2 + 4, bakePlateKey(scene, l.cardW * 0.94, l.plateH, gold))
      .setScale(BAKED_SCALE);
    const name = scene.add
      .text(
        0,
        plate.y,
        worldLabel(id),
        this._style('displayM', COLOUR_HEX.ink, COLOUR_HEX.cloud, l.plateH * 0.6),
      )
      .setOrigin(0.5);
    this._fit(name, l.cardW * 0.88);
    cont.add(frame ? [pic, frame, plate, name] : [pic, plate, name]);
    return { cont, pic, frame, plate, name, gold, shown: id, swaps: 0, out: false };
  }

  private _style(
    tier: keyof typeof TYPE_SCALE,
    fill: string,
    stroke: string,
    size: number,
  ): Phaser.Types.GameObjects.Text.TextStyle {
    const s = textStyle(tier, fill, stroke);
    const k = size / parseFloat(TYPE_SCALE[tier].fontSize);
    return {
      ...s,
      fontSize: `${Math.round(size)}px`,
      strokeThickness: Math.max(2, (s.strokeThickness ?? 3) * k),
    };
  }

  private _fit(t: Phaser.GameObjects.Text, maxW: number): void {
    t.setScale(1);
    if (t.width > maxW) t.setScale(maxW / t.width);
  }

  /** The big name for world `id` (made once, at the top). */
  private _banner(id: string): Phaser.GameObjects.Text {
    let t = this._banners.get(id);
    if (t) return t;
    const l = this._l;
    t = this._scene.add
      .text(
        l.cx,
        l.bannerY,
        worldLabel(id),
        this._style('displayXL', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink, l.bannerSize),
      )
      .setOrigin(0.5)
      .setVisible(false);
    this._fit(t, (this._screen.right - this._screen.left) * 0.92);
    t.setData('fit', t.scaleX);
    this._root.add(t);
    this._banners.set(id, t);
    return t;
  }

  /** Makes the names of these worlds now. */
  names(ids: readonly string[]): void {
    for (const id of ids) this._banner(id);
  }

  /** Makes a few of the names not yet made (so the spin never stalls on text). */
  warm(max = 3): void {
    let made = 0;
    for (const id of ALL_WORLDS) {
      if (this._banners.has(id)) continue;
      this._banner(id);
      if (++made >= max) return;
    }
  }

  /** The one name at the top: world `id` at `scale` of its fitted size and opacity `alpha` (null: none). */
  title(id: string | null, scale: number, alpha: number): void {
    for (const [k, t] of this._banners) t.setVisible(k === id);
    if (id === null) return;
    const b = this._banner(id);
    // Its swell never carries a long name off an upright screen.
    const most = ((this._screen.right - this._screen.left) * 0.97) / Math.max(1, b.width);
    b.setVisible(true)
      .setAlpha(alpha)
      .setScale(Math.min((b.getData('fit') as number) * scale, most));
  }
}
