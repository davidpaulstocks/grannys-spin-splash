/**
 * The singer just won: it swells out of the burst cage into the middle over turning rays, three
 * stars land over its head and the round's coins count up under its feet; a flashbulb makes it a
 * sticker, which flies to its place in the band. Pure looks; the beats are `winRules.winFrame`.
 */

import Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { textStyle } from '../../../utils/typography';
import { bakeCarnivalCoins } from '../coins/carnCoinArt';
import { FREED_RAYS } from '../freed/freedArt';
import { WIN, WIN_DEPTH, WIN_LOOK } from './win.data';
import { WIN_ART } from './winArt';
import { singerPicture } from './winKeys';
import type { WinLayout } from './winLayout';
import { tallyShown, type WinFrame } from './winRules';

const FLY_LIFT_PX = 90;
const STAR_GAP_PX = 62;

export class WinHero {
  private readonly _items: Phaser.GameObjects.GameObject[] = [];
  private readonly _rays: Phaser.GameObjects.Image;
  private readonly _edge: Phaser.GameObjects.Image | null;
  private readonly _img: Phaser.GameObjects.Image | null;
  private readonly _stars: Phaser.GameObjects.Image[] = [];
  private readonly _coin: Phaser.GameObjects.Image;
  private readonly _tally: Phaser.GameObjects.Text;
  private readonly _heroScale: number;
  private _lastTally = -1;

  constructor(
    scene: Phaser.Scene,
    placeId: string,
    private readonly _l: WinLayout,
    private readonly _from: { x: number; y: number },
    private readonly _to: { x: number; y: number; h: number },
    private readonly _starsWon: number,
    private readonly _gold: number,
  ) {
    const h = _l.hero;
    this._rays = scene.add
      .image(h.x, h.y - h.h / 2, FREED_RAYS)
      .setDepth(WIN_DEPTH.rays)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(BAKED_SCALE * (h.h / 170));
    const key = singerPicture(placeId).key;
    const has = scene.textures.exists(key);
    this._edge = has
      ? scene.add.image(0, 0, key).setOrigin(0.5, 1).setDepth(WIN_DEPTH.hero).setTintFill(0xffffff)
      : null;
    this._img = has ? scene.add.image(0, 0, key).setOrigin(0.5, 1).setDepth(WIN_DEPTH.hero) : null;
    this._heroScale = this._img ? h.h / this._img.height : 1;
    for (let i = 0; i < 3; i++)
      this._stars.push(
        scene.add
          .image(
            h.x + (i - 1) * STAR_GAP_PX,
            _l.starsY - (i === 1 ? 10 : 0),
            i < _starsWon ? WIN_ART.star : WIN_ART.starOff,
          )
          .setDepth(WIN_DEPTH.hero)
          .setScale(0),
      );
    this._coin = scene.add
      .image(h.x - 54, _l.tallyY, bakeCarnivalCoins(scene).hud)
      .setDepth(WIN_DEPTH.hero)
      .setScale(BAKED_SCALE * 1.5);
    this._tally = scene.add
      .text(h.x - 28, _l.tallyY, '', textStyle('displayM', '#FFC93C', '#1F2138'))
      .setOrigin(0, 0.5)
      .setDepth(WIN_DEPTH.hero);
    this._items.push(this._rays, ...this._stars, this._coin, this._tally);
    if (this._edge) this._items.push(this._edge);
    if (this._img) this._items.push(this._img);
    this.setVisible(false);
  }

  setVisible(on: boolean): void {
    for (const i of this._items) (i as Phaser.GameObjects.Image).setVisible(on);
  }

  /** Per frame: `f` is the moment's frame, `tMs` its time. */
  update(f: WinFrame, tMs: number): void {
    const h = this._l.hero;
    const flying = f.fly > 0;
    const gone = f.stamped;
    const fade = gone ? 0 : 1 - f.fly;
    this._rays
      .setRotation(tMs / 2600)
      .setAlpha(0.9 * fade * Math.min(1, tMs / 200))
      .setVisible(!gone);
    // Out of the cage to the middle, then (as a sticker) in an arc to its place in the band.
    const k = Math.min(1, tMs / WIN.popMs);
    const e = 1 - (1 - k) * (1 - k);
    let x = this._from.x + (h.x - this._from.x) * e;
    let y = this._from.y + (h.y - this._from.y) * e;
    let scale = this._heroScale * Math.max(0.05, f.pop);
    if (flying) {
      x = h.x + (this._to.x - h.x) * f.fly;
      y = h.y + (this._to.y - h.y) * f.fly - Math.sin(f.fly * Math.PI) * FLY_LIFT_PX;
      scale =
        this._heroScale +
        ((this._img ? this._to.h / this._img.height : 1) - this._heroScale) * f.fly;
    }
    const bob = flying ? 0 : Math.sin(tMs / 170) * 5;
    this._img
      ?.setPosition(x, y + bob)
      .setScale(scale)
      .setVisible(!gone)
      .setRotation(flying ? Math.sin(f.fly * Math.PI) * -0.18 : 0);
    if (this._edge && this._img) {
      const grow = 1 + WIN_LOOK.stickerEdge;
      this._edge
        .setPosition(x, y + bob + (this._img.displayHeight * WIN_LOOK.stickerEdge) / 2)
        .setScale(scale * grow)
        .setRotation(this._img.rotation)
        .setVisible(f.sticker && !gone);
    }
    this._stars.forEach((s, i) => {
      const on = f.stars > i && !gone;
      const born = tMs - (WIN.starAtMs[i] ?? 0);
      const pop = on ? 1 + 0.5 * Math.max(0, 1 - born / 180) : 0;
      s.setVisible(on)
        .setScale(BAKED_SCALE * pop * (i < this._starsWon ? 1 : 0.8))
        .setAlpha(fade);
    });
    const shown = tallyShown(this._gold, f.tally);
    if (shown !== this._lastTally) {
      this._lastTally = shown;
      this._tally.setText(`+${shown.toLocaleString('en-US')}`);
    }
    const tallyOn = this._gold > 0 && tMs >= WIN.tallyFromMs && !gone;
    this._coin.setVisible(tallyOn).setAlpha(fade);
    this._tally.setVisible(tallyOn).setAlpha(fade);
  }

  destroy(): void {
    for (const i of this._items) i.destroy();
  }
}
