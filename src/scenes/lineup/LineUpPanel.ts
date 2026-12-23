/**
 * The Line-Up's panel: the launcher chosen in the row, big over its tier's colour, its name, three
 * picture chips (what it does, what it splashes, its tier) and one button. Owned and not in her hands:
 * the green tick puts it there (the only choice a player makes here). In her hands: a Mint Green tick.
 * The next one: a bar of the gold saved toward it. Further up: a dark shape and nothing to press.
 * A launcher whose new art is in is shown by its hero picture (art/showcase.ts), its card or today's
 * picture until that is in.
 */

import Phaser from 'phaser';

import { createButton } from '../../ui/Button';
import { rarityColour } from '../../ui/gunRarity';
import { BAKED_SCALE } from '../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../utils/colour';
import { textStyle } from '../../utils/typography';
import { rowOf, tierIndexOf } from '../carnival/launchers/catalogRules';
import { showcaseKey } from '../carnival/launchers/art/showcase';
import { fetchShowcase } from '../carnival/launchers/art/showcaseLoad';
import { LAUNCHER_RAYS, bakeLauncherRays } from '../carnival/prize/prizeArt';
import { drawChips } from './lineUpChips';
import type { PanelLayout } from './lineUpLayout';
import { canEquip, type LineUpEntry } from './lineUpState';
import type { Rect } from '../../ui/menu/menuFrame';

const BAR_W = 220;
const BAR_H = 26;

export class LineUpPanel {
  private readonly _back: Phaser.GameObjects.Graphics;
  private readonly _rays: Phaser.GameObjects.Image;
  private readonly _pic: Phaser.GameObjects.Image;
  private readonly _name: Phaser.GameObjects.Text;
  private readonly _chips: Phaser.GameObjects.Graphics;
  private readonly _bar: Phaser.GameObjects.Graphics;
  private _button: Phaser.GameObjects.Container | null = null;
  private _want = '';

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _rect: Rect,
    private readonly _p: PanelLayout,
    private readonly _onUse: (id: string) => void,
  ) {
    bakeLauncherRays(_scene);
    const r = _rect;
    this._back = _scene.add.graphics().setDepth(4);
    this._back.fillStyle(COLOUR.ink, 0.55).fillRoundedRect(r.x, r.y + 6, r.width, r.height, 30);
    this._back.fillStyle(COLOUR.cloud, 0.96).fillRoundedRect(r.x, r.y, r.width, r.height, 30);
    this._back.lineStyle(5, COLOUR.ink, 1).strokeRoundedRect(r.x, r.y, r.width, r.height, 30);
    const pc = { x: _p.picture.x + _p.picture.width / 2, y: _p.picture.y + _p.picture.height / 2 };
    this._rays = _scene.add.image(pc.x, pc.y, LAUNCHER_RAYS).setDepth(5).setScale(BAKED_SCALE);
    this._rays.setScale((BAKED_SCALE * _p.picture.width) / 430);
    this._pic = _scene.add.image(pc.x, pc.y, '__MISSING').setDepth(6).setVisible(false);
    this._name = _scene.add
      .text(_p.name.x, _p.name.y, '', textStyle('displayM', COLOUR_HEX.ink, COLOUR_HEX.cloud))
      .setOrigin(0.5)
      .setDepth(6);
    this._chips = _scene.add.graphics().setDepth(6);
    this._bar = _scene.add.graphics().setDepth(6);
    _scene.tweens.add({ targets: this._rays, angle: 360, duration: 9000, repeat: -1 });
  }

  /** Shows entry `e`. */
  show(e: LineUpEntry): void {
    const row = rowOf(e.id);
    const tier = row ? rarityColour(row.rarity) : COLOUR.softSlate;
    this._rays.setTint(tier).setAlpha(e.state === 'shadow' ? 0.25 : 0.7);
    const has = (k: string): boolean => this._scene.textures.exists(k);
    const key = showcaseKey(e.id, has, true);
    this._want = e.id;
    if (has(key)) {
      const box = this._p.picture;
      this._pic.setTexture(key).setVisible(true).clearTint().setAlpha(1);
      this._pic.setScale(
        Math.min((box.width * 0.95) / this._pic.width, (box.height * 0.8) / this._pic.height),
      );
      if (e.state === 'ghost') this._pic.setAlpha(0.6);
      if (e.state === 'shadow') this._pic.setTintFill(0x8a8fae);
    } else this._pic.setVisible(false);
    // What is missing (its hero picture, or today's picture) is fetched; shown again when it arrives, if still chosen.
    fetchShowcase(this._scene, [e.id], true, () => {
      if (this._want === e.id && this._pic.active) this.show(e);
    });
    this._name.setText(e.state === 'shadow' || !row ? '' : row.name);
    const fit = this._rect.width - 40;
    this._name.setScale(this._name.width > fit ? fit / this._name.width : 1);
    if (row && e.state !== 'shadow')
      drawChips(this._chips, this._p.chips, {
        payload: row.payload,
        material: row.material,
        tierColour: tier,
        pips: tierIndexOf(e.id) + 1,
      });
    else this._chips.clear();
    this._button?.destroy();
    this._button = null;
    this._bar.clear();
    const b = this._p.button;
    if (canEquip(e)) {
      this._button = createButton(this._scene, {
        x: b.x,
        y: b.y,
        label: '',
        icon: 'tick',
        size: 'lg',
        onClick: () => this._onUse(e.id),
      }).setDepth(7);
    } else if (e.equipped) {
      this._bar.fillStyle(COLOUR.ink, 1).fillCircle(b.x, b.y, 34);
      this._bar.fillStyle(COLOUR.mintGreen, 1).fillCircle(b.x, b.y, 30);
      this._bar.lineStyle(7, COLOUR.ink, 1);
      this._bar
        .beginPath()
        .moveTo(b.x - 14, b.y + 1)
        .lineTo(b.x - 3, b.y + 12)
        .lineTo(b.x + 15, b.y - 10)
        .strokePath();
    } else if (e.state === 'next') {
      const x = b.x - BAR_W / 2;
      const y = b.y - BAR_H / 2;
      this._bar.fillStyle(COLOUR.ink, 0.7).fillRoundedRect(x, y, BAR_W, BAR_H, BAR_H / 2);
      const w = Math.max(BAR_H - 8, (BAR_W - 8) * e.fill);
      this._bar
        .fillStyle(COLOUR.sunnyGold, 1)
        .fillRoundedRect(x + 4, y + 4, w, BAR_H - 8, (BAR_H - 8) / 2);
      this._bar.fillStyle(COLOUR.sunnyGold, 1).fillCircle(x - 22, b.y, 15);
      this._bar.lineStyle(3, COLOUR.ink, 1).strokeCircle(x - 22, b.y, 15);
    }
  }

  destroy(): void {
    for (const o of [this._back, this._rays, this._pic, this._name, this._chips, this._bar])
      o.destroy();
    this._button?.destroy();
  }
}
