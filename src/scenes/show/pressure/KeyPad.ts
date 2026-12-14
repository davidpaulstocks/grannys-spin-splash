/**
 * The desktop key cues (the counterpart of the touch aim dial): four arrow keycaps in a cross at the
 * bottom-left that light gold while pressed, and a wide SPACE keycap under the FIRE button's side.
 * Arrow keys or WASD swing the aim left and right about the nozzle and push it far or near, so the
 * keyboard alone can play; the mouse still aims directly and takes over the moment it moves.
 * Shown only where touch controls are not wanted. Baked keycaps, no Graphics on screen.
 */

import Phaser from 'phaser';

import { textStyle } from '../../../utils/typography';
import { COLOUR_HEX } from '../../../utils/colour';
import { usesTouchControls } from '../../../ui/touchControls';
import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { fromBottom, view } from '../../../utils/view';
import type { InputManager } from '../../../systems/InputManager';

const CAP = 44;
const GAP = 6;
const DEPTH = 390;
const SWING_PER_S = 1.6;
const REACH_PER_S = 360;
const MIN_REACH = 140;
const MAX_REACH = 680;
const KEYS = ['up', 'left', 'down', 'right'] as const;
type Dir = (typeof KEYS)[number];
/** Arrow pointing right, rotated per key; unrotated for right. */
const ROTATE: Readonly<Record<Dir, number>> = { right: 0, down: 90, left: 180, up: 270 };

export interface KeyPadDeps {
  readonly scene: Phaser.Scene;
  readonly input: InputManager;
  readonly nozzle: () => { readonly x: number; readonly y: number };
  /** Where the FIRE button is, for the SPACE keycap under it. */
  readonly fireAt: () => { readonly x: number; readonly y: number };
}

export class KeyPad {
  private readonly _caps = new Map<Dir, Phaser.GameObjects.Image>();
  private readonly _glyphs = new Map<Dir, Phaser.GameObjects.Image>();
  private _space: Phaser.GameObjects.Image | null = null;
  private _spaceLabel: Phaser.GameObjects.Text | null = null;
  private _shown = true;
  private _holding = false;

  constructor(private readonly _d: KeyPadDeps) {
    const scene = _d.scene;
    bakeGraphics(scene, 'keycap', CAP / 2 + 4, (g) => {
      g.fillStyle(COLOUR.ink, 0.3).fillRoundedRect(-CAP / 2, -CAP / 2 + 4, CAP, CAP, 10);
      g.fillStyle(0xffffff, 1).fillRoundedRect(-CAP / 2, -CAP / 2, CAP, CAP, 10);
      g.lineStyle(3, COLOUR.ink, 1).strokeRoundedRect(-CAP / 2, -CAP / 2, CAP, CAP, 10);
    });
    bakeGraphics(scene, 'keycap-arrow', 12, (g) => {
      g.fillStyle(COLOUR.ink, 1).fillTriangle(-6, -8, -6, 8, 9, 0);
    });
    for (const k of KEYS) {
      this._caps.set(k, scene.add.image(0, 0, 'keycap').setScale(BAKED_SCALE).setDepth(DEPTH));
      this._glyphs.set(
        k,
        scene.add
          .image(0, 0, 'keycap-arrow')
          .setScale(BAKED_SCALE)
          .setAngle(ROTATE[k])
          .setDepth(DEPTH + 1),
      );
    }
    bakeGraphics(scene, 'keycap-space', 56, (g) => {
      g.fillStyle(COLOUR.ink, 0.3).fillRoundedRect(-52, -14 + 4, 104, 28, 10);
      g.fillStyle(0xffffff, 1).fillRoundedRect(-52, -14, 104, 28, 10);
      g.lineStyle(3, COLOUR.ink, 1).strokeRoundedRect(-52, -14, 104, 28, 10);
    });
    this._space = scene.add.image(0, 0, 'keycap-space').setScale(BAKED_SCALE).setDepth(DEPTH);
    this._spaceLabel = scene.add
      .text(0, 0, 'SPACE', textStyle('caption', COLOUR_HEX.ink, COLOUR_HEX.cloud))
      .setOrigin(0.5)
      .setDepth(DEPTH + 1);
    scene.events.on(Phaser.Scenes.Events.UPDATE, this._update, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
    this._place();
  }

  destroy(): void {
    this._d.scene.events.off(Phaser.Scenes.Events.UPDATE, this._update, this);
    for (const i of [...this._caps.values(), ...this._glyphs.values()]) i.destroy();
    this._space?.destroy();
    this._spaceLabel?.destroy();
  }

  /** Cross layout at the bottom-left: up above, left/down/right in a row. */
  private _place(): void {
    const step = CAP + GAP;
    const cx = view.left + 24 + step * 1.5 + 8;
    const baseY = fromBottom(720 - (view.portrait ? 120 : 104)) - step;
    const spot: Readonly<Record<Dir, { x: number; y: number }>> = {
      up: { x: cx, y: baseY },
      left: { x: cx - step, y: baseY + step },
      down: { x: cx, y: baseY + step },
      right: { x: cx + step, y: baseY + step },
    };
    for (const k of KEYS) {
      this._caps.get(k)?.setPosition(spot[k].x, spot[k].y);
      this._glyphs.get(k)?.setPosition(spot[k].x, spot[k].y);
    }
  }

  private _update(_t: number, delta: number): void {
    const d = this._d;
    const wanted = !usesTouchControls(d.scene.sys.game, d.input.isTouchAim());
    if (wanted !== this._shown) {
      this._shown = wanted;
      for (const i of [...this._caps.values(), ...this._glyphs.values()]) i.setVisible(wanted);
      this._space?.setVisible(wanted);
      this._spaceLabel?.setVisible(wanted);
    }
    if (!wanted) return;
    const fire = d.fireAt();
    this._space?.setPosition(fire.x, fire.y + 80);
    this._spaceLabel?.setPosition(fire.x, fire.y + 80);
    if (d.input.isSpaceDown()) this._space?.setTint(COLOUR.sunnyGold);
    else this._space?.clearTint();
    const keys = d.input.aimKeys();
    for (const k of KEYS) {
      if (keys[k]) this._caps.get(k)?.setTint(COLOUR.sunnyGold);
      else this._caps.get(k)?.clearTint();
    }
    const any = keys.left || keys.right || keys.up || keys.down;
    if (!any) {
      if (this._holding) d.input.setAimOverride(null);
      this._holding = false;
      return;
    }
    this._holding = true;
    const dt = delta / 1000;
    const nozzle = d.nozzle();
    const cur = d.input.getPointer();
    let angle = Math.atan2(cur.y - nozzle.y, cur.x - nozzle.x);
    let reach = Math.hypot(cur.x - nozzle.x, cur.y - nozzle.y);
    // Up is "straight up the screen", so left/right turn the aim about the nozzle.
    angle += ((keys.right ? 1 : 0) - (keys.left ? 1 : 0)) * SWING_PER_S * dt;
    reach += ((keys.up ? 1 : 0) - (keys.down ? 1 : 0)) * REACH_PER_S * dt;
    reach = Math.min(MAX_REACH, Math.max(MIN_REACH, reach));
    d.input.setAimOverride(
      { x: nozzle.x + Math.cos(angle) * reach, y: nozzle.y + Math.sin(angle) * reach },
      false,
    );
  }
}
