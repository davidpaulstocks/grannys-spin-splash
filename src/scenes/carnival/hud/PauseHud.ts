/**
 * The Carnival's pause button: a small round cloud face with two ink bars, tucked in the view's top-left
 * corner (`hudLayout.pauseLayout`). It is deliberate: only a press HELD for `HOLD_MS` pauses (as it is lifted) (the same
 * path as ESC: Poki is told gameplay stopped, the band fades), a gold ring filling round it as it goes; a
 * quick tap, or a release before the ring completes, does nothing. Its small zone claims the pointer so
 * the press is never a sling pull or a tap-throw. It steps aside while the stage is taken (the cage's climax, a win, a reveal).
 */

import Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphicsRect } from '../../../utils/bake';
import { bakePlateAs } from '../../../ui/glass/glassPaint';
import { glassOn } from '../../../ui/glass/glassOn';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { pauseCarnival } from '../CarnivalPause';
import { claim, unclaim } from '../controls/schemeTypes';
import { pauseLayout } from './hudLayout';
import { holdDone, holdProgress } from './pauseHold';

const DEPTH = 69;
const PRESSED_SCALE = 0.9;
const READY_SCALE = 1.15;
/** The outline's thickness and the bars' share of the face (width, height, offset from centre). */
const RIM_SHARE = 0.09;
const BAR_W_SHARE = 0.14;
const BAR_H_SHARE = 0.38;
const BAR_GAP_SHARE = 0.1;
const RING_WIDTH_SHARE = 0.12;
const RING_ALPHA = 0.95;

export class PauseHud {
  private readonly _face: Phaser.GameObjects.Image;
  /** The glass under the bars. */
  private _disc: Phaser.GameObjects.Image | null = null;
  private readonly _zone: Phaser.GameObjects.Zone;
  private readonly _ring: Phaser.GameObjects.Graphics;
  private readonly _layout = pauseLayout(view);
  private _down = -1;
  private _heldMs = 0;
  /** Lets go of the press: the ring clears, the pointer is given back. */
  private readonly _up = (p: Phaser.Input.Pointer): void => {
    if (p.id !== this._down) return;
    const ready = holdDone(this._heldMs);
    this._release();
    if (ready) pauseCarnival(this._scene);
  };
  private readonly _tick = (_t: number, dt: number): void => {
    if (this._down < 0) return;
    this._heldMs += dt;
    this._drawRing(holdProgress(this._heldMs));
    // Ready: the ring is full and the face swells; the pause itself comes as the finger lifts (so the
    // lift is never read by the pause screen as a tap on its dimmed backdrop, which would resume it).
    if (holdDone(this._heldMs)) this._face.setScale(BAKED_SCALE * READY_SCALE);
  };

  private _release(): void {
    unclaim(this._down);
    this._down = -1;
    this._heldMs = 0;
    this._ring.clear();
    this._face.setScale(BAKED_SCALE);
  }

  private _drawRing(share: number): void {
    const L = this._layout;
    const w = L.size * RING_WIDTH_SHARE;
    const r = L.size / 2 + w / 2;
    this._ring.clear();
    this._ring.lineStyle(w, COLOUR.sunnyGold, RING_ALPHA);
    this._ring.beginPath();
    this._ring.arc(L.x, L.y, r, -Math.PI / 2, -Math.PI / 2 + share * Math.PI * 2, false);
    this._ring.strokePath();
  }

  constructor(private readonly _scene: Phaser.Scene) {
    const L = this._layout;
    const key = `pause-hud-${L.size}`;
    const r = L.size / 2;
    const glass = glassOn();
    bakeGraphicsRect(_scene, key, r + 2, r + 2, (g) => {
      const rim = L.size * RIM_SHARE;
      if (!glass) {
        g.fillStyle(COLOUR.ink, 0.25).fillCircle(0, 3, r);
        g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, r);
        g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 0, r - rim);
      }
      const w = L.size * BAR_W_SHARE;
      const h = L.size * BAR_H_SHARE;
      const off = (L.size * BAR_GAP_SHARE + w) / 2;
      g.fillStyle(glass ? COLOUR.cloud : COLOUR.ink, 1);
      g.fillRoundedRect(-off - w / 2, -h / 2, w, h, w / 2);
      g.fillRoundedRect(off - w / 2, -h / 2, w, h, w / 2);
    });
    this._face = _scene.add.image(L.x, L.y, key).setScale(BAKED_SCALE).setDepth(DEPTH);
    if (glass) {
      const plate = bakePlateAs(_scene, `pause-glass-${L.size}`, 'dark', L.size, L.size, r);
      this._disc = _scene.add
        .image(L.x, L.y, plate)
        .setScale(BAKED_SCALE)
        .setDepth(DEPTH - 0.1);
    }
    this._ring = _scene.add.graphics().setDepth(DEPTH + 1);
    this._zone = _scene.add.zone(L.x, L.y, L.zone, L.zone).setDepth(DEPTH).setInteractive();
    this._zone.on('pointerdown', (p: Phaser.Input.Pointer) => {
      this._down = p.id;
      this._heldMs = 0;
      claim(p.id);
      this._face.setScale(BAKED_SCALE * PRESSED_SCALE);
    });
    _scene.events.on('update', this._tick);
    _scene.input.on('pointerup', this._up);
    _scene.input.on('pointerupoutside', this._up);
  }

  /** Shows or hides it (and its press zone). */
  setVisible(on: boolean): void {
    this._face.setVisible(on);
    this._disc?.setVisible(on);
    if (!on && this._down >= 0) this._release();
    if (this._zone.input) this._zone.input.enabled = on;
  }

  destroy(): void {
    this._scene.events.off('update', this._tick);
    this._scene.input.off('pointerup', this._up);
    this._scene.input.off('pointerupoutside', this._up);
    this._ring.destroy();
    this._face.destroy();
    this._disc?.destroy();
    this._zone.destroy();
  }
}
