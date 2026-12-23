/**
 * The Carnival's pause button: a small round cloud face with two ink bars, top centre between the cage
 * and the hearts (`hudLayout.pauseLayout`). It pauses on release (the same path as ESC: Poki is told
 * gameplay stopped, the band fades), and its zone claims the pointer so the press is never a sling pull
 * or a tap-throw. It steps aside while the stage is taken (the cage's climax, a win, a reveal).
 */

import Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { pauseCarnival } from '../CarnivalPause';
import { claim, unclaim } from '../controls/schemeTypes';
import { pauseLayout } from './hudLayout';

const DEPTH = 69;
const PRESSED_SCALE = 0.9;
/** The outline's thickness and the bars' share of the face (width, height, offset from centre). */
const RIM_SHARE = 0.09;
const BAR_W_SHARE = 0.14;
const BAR_H_SHARE = 0.38;
const BAR_GAP_SHARE = 0.1;

export class PauseHud {
  private readonly _face: Phaser.GameObjects.Image;
  private readonly _zone: Phaser.GameObjects.Zone;
  private _down = -1;
  private readonly _up = (p: Phaser.Input.Pointer): void => {
    if (p.id !== this._down) return;
    this._down = -1;
    unclaim(p.id);
    this._face.setScale(BAKED_SCALE);
  };

  constructor(private readonly _scene: Phaser.Scene) {
    const L = pauseLayout(view);
    const key = `pause-hud-${L.size}`;
    const r = L.size / 2;
    bakeGraphicsRect(_scene, key, r + 2, r + 2, (g) => {
      const rim = L.size * RIM_SHARE;
      g.fillStyle(COLOUR.ink, 0.25).fillCircle(0, 3, r);
      g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, r);
      g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 0, r - rim);
      const w = L.size * BAR_W_SHARE;
      const h = L.size * BAR_H_SHARE;
      const off = (L.size * BAR_GAP_SHARE + w) / 2;
      g.fillStyle(COLOUR.ink, 1);
      g.fillRoundedRect(-off - w / 2, -h / 2, w, h, w / 2);
      g.fillRoundedRect(off - w / 2, -h / 2, w, h, w / 2);
    });
    this._face = _scene.add.image(L.x, L.y, key).setScale(BAKED_SCALE).setDepth(DEPTH);
    this._zone = _scene.add.zone(L.x, L.y, L.zone, L.zone).setDepth(DEPTH).setInteractive();
    this._zone.on('pointerdown', (p: Phaser.Input.Pointer) => {
      this._down = p.id;
      claim(p.id);
      this._face.setScale(BAKED_SCALE * PRESSED_SCALE);
    });
    this._zone.on('pointerup', (p: Phaser.Input.Pointer) => {
      const was = this._down === p.id;
      this._up(p);
      if (was) pauseCarnival(_scene);
    });
    _scene.input.on('pointerup', this._up);
    _scene.input.on('pointerupoutside', this._up);
  }

  /** Shows or hides it (and its press zone). */
  setVisible(on: boolean): void {
    this._face.setVisible(on);
    if (this._zone.input) this._zone.input.enabled = on;
  }

  destroy(): void {
    this._scene.input.off('pointerup', this._up);
    this._scene.input.off('pointerupoutside', this._up);
    this._face.destroy();
    this._zone.destroy();
  }
}
