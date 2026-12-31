/**
 * The winner's card at its big size: the next world's own painting in a frame, its name, NEW, its villain
 * leaning over the top with the next friend caged beside him, and three of his gang. Whatever picture is not
 * in is left out, and joins if it lands while the card is up: nothing here ever waits for one.
 */

import type Phaser from 'phaser';

import { loadedBackgroundKey, worldThumbKey } from '../../../../entities/world/worldBackgrounds';
import { coinLoaded, coinTextureKey } from '../../../../ui/coinArt';
import { BAKED_SCALE } from '../../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../../utils/colour';
import { textStyle } from '../../../../utils/typography';
import { bakePlateKey, bakeWhite } from '../../wheel/upliftArt';
import { worldLabel } from '../../wheel/WheelDeck';
import {
  CAGE_BACK,
  CAGE_FRONT,
  sadPicture,
  singerPicture,
  villainPicture,
} from '../../win/winKeys';
import { gangPictures } from './gangPictures';
import { bakeCardFrame, bakeFlag, bakeGoldCoin, fillBox, fitTall } from './revealArt';
import type { RevealLayout, Stand } from './revealLayout';
import { REVEAL, cardFrame, gangPop, smooth } from './revealRules';

type Img = Phaser.GameObjects.Image;
type Box = Phaser.GameObjects.Container;

export class RevealCard {
  readonly root: Box;
  /** All but the painting and its frame: they leave first as the card is claimed. */
  private readonly _behind: Box;
  private readonly _front: Box;
  private readonly _pics: Box;
  private _full: Img | null = null;
  private _fullAt = -1;
  private _villain: Box | null = null;
  private _cage: Box | null = null;
  private readonly _gang: Box[] = [];
  private _gangPicked = false;
  private readonly _name: Box;
  private readonly _flag: Box;
  private readonly _badge: Box | null;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _id: string,
    gold: boolean,
    private readonly _l: RevealLayout,
  ) {
    const l = _l;
    const scene = _scene;
    this.root = scene.add.container(l.cx, l.cy);
    this._behind = scene.add.container(0, 0);
    this._pics = scene.add.container(0, 0);
    this._front = scene.add.container(0, 0);
    const thumb = worldThumbKey(scene, _id);
    const under = scene.add.image(0, 0, thumb ?? bakeWhite(scene));
    if (thumb) fillBox(under, this.picW, this.picH);
    else under.setDisplaySize(this.picW, this.picH).setTint(COLOUR.waterBlue);
    this._pics.add(under);
    const frame = scene.add
      .image(0, 0, bakeCardFrame(scene, l.w, l.h, l.rim, gold))
      .setScale(BAKED_SCALE);
    this.root.add([this._behind, this._pics, frame, this._front]);
    this._name = this._makeName(gold);
    this._flag = this._makeFlag();
    this._badge = gold ? this._makeBadge() : null;
    this._late(0);
  }

  /** The painting's size inside the frame. */
  get picW(): number {
    return this._l.w - this._l.rim * 1.4;
  }

  get picH(): number {
    return this._l.h - this._l.rim * 1.4;
  }

  private _words(text: string, size: number, fill: string, edge: string): Phaser.GameObjects.Text {
    const s = { ...textStyle('displayXL', fill, edge), fontSize: `${Math.round(size)}px` };
    return this._scene.add.text(0, 0, text, s).setOrigin(0.5);
  }

  private _makeName(gold: boolean): Box {
    const n = this._l.name;
    const text = this._words(worldLabel(this._id), n.size, COLOUR_HEX.ink, COLOUR_HEX.cloud);
    text.setScale(Math.min(1, n.maxW / Math.max(1, text.width)));
    const plate = this._scene.add
      .image(
        0,
        0,
        bakePlateKey(this._scene, Math.min(n.maxW, text.displayWidth) + n.size, n.h, gold),
      )
      .setScale(BAKED_SCALE);
    const box = this._scene.add.container(0, n.y, [plate, text]);
    this._front.add(box);
    return box;
  }

  private _makeFlag(): Box {
    const f = this._l.flag;
    const w = f.h * 2.5;
    const text = this._words('NEW', f.h * 0.66, COLOUR_HEX.cloud, COLOUR_HEX.ink).setX(-f.h * 0.14);
    const cloth = this._scene.add.image(0, 0, bakeFlag(this._scene, w, f.h)).setScale(BAKED_SCALE);
    const box = this._scene.add.container(f.x, f.y, [cloth, text]).setRotation(-0.14);
    this._front.add(box);
    return box;
  }

  private _makeBadge(): Box {
    const b = this._l.badge;
    const key = coinLoaded(this._scene, 'coin')
      ? coinTextureKey('coin')
      : bakeGoldCoin(this._scene);
    const coin = this._scene.add.image(0, 0, key);
    coin.setScale(b.d / Math.max(1, coin.height));
    const text = this._words('x2', b.d * 0.5, COLOUR_HEX.cloud, COLOUR_HEX.ink);
    const box = this._scene.add.container(b.x, b.y, [coin, text]);
    this._front.add(box);
    return box;
  }

  /** Whatever has landed since: the full painting, the villain, the caged friend. */
  private _late(ms: number): void {
    const scene = this._scene;
    if (!this._full) {
      const key = loadedBackgroundKey(scene, this._id);
      if (key) {
        this._full = fillBox(scene.add.image(0, 0, key), this.picW, this.picH).setAlpha(0);
        this._fullAt = ms;
        this._pics.add(this._full);
      }
    }
    if (!this._villain) {
      const pic = villainPicture(this._id);
      if (pic && scene.textures.exists(pic.key)) {
        const s = this._l.villain;
        const img = fitTall(scene.add.image(0, 0, pic.key), s.h, this._l.w * 0.6).setOrigin(0.5, 1);
        this._villain = scene.add.container(s.x, s.foot, [img]);
        this._behind.addAt(this._villain, 0);
      }
    }
    if (!this._cage) this._cage = this._makeCage();
  }

  private _makeCage(): Box | null {
    const scene = this._scene;
    const pics = [sadPicture(this._id), singerPicture(this._id)];
    const friend = pics.find((p) => scene.textures.exists(p.key));
    if (!friend || !scene.textures.exists(CAGE_FRONT)) return null;
    const s: Stand = this._l.cage;
    const box = scene.add.container(s.x, s.foot);
    if (scene.textures.exists(CAGE_BACK))
      box.add(fitTall(scene.add.image(0, 0, CAGE_BACK), s.h).setOrigin(0.5, 1));
    box.add(
      fitTall(scene.add.image(0, -s.h * 0.1, friend.key), s.h * 0.62, s.h * 0.62).setOrigin(0.5, 1),
    );
    box.add(fitTall(scene.add.image(0, 0, CAGE_FRONT), s.h).setOrigin(0.5, 1));
    this._behind.add(box);
    return box;
  }

  private _makeGang(): void {
    this._gangPicked = true;
    gangPictures(this._scene, this._id).forEach((key, i) => {
      const s = this._l.gang[i];
      if (!s) return;
      const img = fitTall(this._scene.add.image(0, 0, key), s.h, s.h * 1.25).setOrigin(0.5, 1);
      const box = this._scene.add.container(s.x, s.foot, [img]);
      this._gang.push(box);
      // Upright they stand on the painting, behind the name; sideways beside the card.
      this._front.addAt(box, 0);
    });
  }

  /** The card `ms` into the reveal: everything popping up in its turn, then alive on the spot. */
  update(ms: number, popMs: number, reduced: boolean): void {
    this._late(ms);
    if (!this._gangPicked && ms >= popMs * 0.8) this._makeGang();
    const f = cardFrame(ms, popMs, reduced);
    this._full?.setAlpha(smooth((ms - Math.max(this._fullAt, popMs * 0.3)) / REVEAL.crossMs));
    const sway = reduced ? 0 : Math.sin(ms / 170);
    this._name.setScale(Math.max(0, f.name));
    this._flag.setScale(Math.max(0, f.flag) * (1 + 0.04 * sway));
    this._badge?.setScale(Math.max(0, f.flag) * (1 - 0.05 * sway));
    const v = this._l.villain;
    this._villain?.setY(v.foot + v.h * (1 - f.villain)).setRotation(-0.05 + 0.035 * sway);
    const c = this._l.cage;
    this._cage
      ?.setY(c.foot + c.h * (1 - f.cage))
      .setRotation(reduced ? 0 : 0.03 * Math.sin(ms / 60) * f.cage);
    this._gang.forEach((g, i) => {
      const k = Math.max(0, gangPop(ms, popMs, i, reduced));
      const hop = reduced ? 0 : Math.max(0, Math.sin(ms / 150 + i * 1.7)) * 9 * Math.min(1, k);
      g.setScale(Math.min(1, k * 1.4), k).setY((this._l.gang[i]?.foot ?? 0) - hop);
    });
  }

  /** Everything but the painting and its frame at opacity `a` (the claim). */
  fadeExtras(a: number): void {
    this._behind.setAlpha(a);
    this._front.setAlpha(a);
  }
}
