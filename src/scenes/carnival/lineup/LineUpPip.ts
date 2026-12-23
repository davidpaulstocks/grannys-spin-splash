/**
 * The way into the Line-Up from play (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 8.2): a
 * small "N/90" pill under the next launcher's picture by the gold bar. The picture and the pill are
 * one 96 px-wide press zone that claims its pointer, so the sling never treats the press as a throw.
 * It goes where the bar goes (it is placed from the bar's picture each frame) and steps aside with it.
 */

import Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import { claim, unclaim } from '../controls/schemeTypes';

const KEY = 'lineup-pip';
const PILL_W = 92;
const PILL_H = 38;
/** The press zone's width (a finger's), and how far under the picture's centre the pill sits. */
const ZONE_W = 96;
const BELOW_PX = 22;
const DEPTH = 69;

export class LineUpPip {
  private readonly _pill: Phaser.GameObjects.Image;
  private readonly _text: Phaser.GameObjects.Text;
  private readonly _zone: Phaser.GameObjects.Zone;
  private _shown = '';
  private readonly _up = (p: Phaser.Input.Pointer): void => unclaim(p.id);

  constructor(
    private readonly _scene: Phaser.Scene,
    onOpen: () => void,
  ) {
    bakeGraphicsRect(_scene, KEY, PILL_W / 2 + 3, PILL_H / 2 + 3, (g) => {
      g.fillStyle(COLOUR.ink, 0.9).fillRoundedRect(
        -PILL_W / 2,
        -PILL_H / 2,
        PILL_W,
        PILL_H,
        PILL_H / 2,
      );
      g.lineStyle(3, COLOUR.sunnyGold, 1).strokeRoundedRect(
        -PILL_W / 2 + 2,
        -PILL_H / 2 + 2,
        PILL_W - 4,
        PILL_H - 4,
        PILL_H / 2 - 2,
      );
    });
    this._pill = _scene.add.image(0, 0, KEY).setScale(BAKED_SCALE).setDepth(DEPTH);
    this._text = _scene.add
      .text(0, 0, '', textStyle('menuBody', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink))
      .setOrigin(0.5)
      .setDepth(DEPTH + 1);
    this._zone = _scene.add.zone(0, 0, ZONE_W, ZONE_W).setDepth(DEPTH).setInteractive();
    this._zone.on('pointerdown', (p: Phaser.Input.Pointer) => {
      claim(p.id);
      onOpen();
    });
    _scene.input.on('pointerup', this._up);
    _scene.input.on('pointerupoutside', this._up);
  }

  /** Places it under the picture at (`x`, `y`) of ring radius `r`, with `owned` of `total`; hidden when `visible` is false. */
  update(
    at: { x: number; y: number },
    r: number,
    owned: number,
    total: number,
    visible: boolean,
  ): void {
    const label = `${owned}/${total}`;
    if (label !== this._shown) {
      this._shown = label;
      this._text.setText(label);
    }
    const py = at.y + r + BELOW_PX;
    this._pill.setPosition(at.x, py).setVisible(visible);
    this._text.setPosition(at.x, py).setVisible(visible);
    // The zone covers the picture's lower half and the pill.
    const top = at.y - r * 0.6;
    const bottom = py + PILL_H / 2;
    this._zone
      .setPosition(at.x, (top + bottom) / 2)
      .setSize(ZONE_W, Math.max(ZONE_W, bottom - top));
    if (this._zone.input) this._zone.input.enabled = visible;
  }

  destroy(): void {
    this._scene.input.off('pointerup', this._up);
    this._scene.input.off('pointerupoutside', this._up);
    this._pill.destroy();
    this._text.destroy();
    this._zone.destroy();
  }
}
