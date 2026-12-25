/**
 * The one wordless cue of the clear cage finale (`FINALE_CLEAR`): a big painted hand doing the real gesture
 * (on a sling it pulls the pouch straight back, away from the cage, and lets go; with a mouse or a tap it
 * presses on the cage), a gentle gold arrow from the launcher to the cage, and, just before the launcher
 * throws by itself, a dotted gold aim line from its muzzle to the cage.
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { HAND_DISPLAY_HEIGHT, HAND_TIP } from '../../../ui/hand.data';
import { COLOUR } from '../../../utils/colour';
import { FINALE_CLEAR as F } from './finale.data';

interface Pt {
  x: number;
  y: number;
}

const ARROW_LEN = 64;
const ARROW_W = 46;
const DOT_GAP = 26;
const DOT_R = 6;

export class FinaleCue {
  private _hand: Phaser.GameObjects.Image | null = null;
  private readonly _arrow: Phaser.GameObjects.Graphics;
  private readonly _line: Phaser.GameObjects.Graphics;
  private _age = 0;
  private _on = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _sling: boolean,
  ) {
    this._arrow = _scene.add.graphics().setDepth(F.depth).setVisible(false);
    this._line = _scene.add
      .graphics()
      .setDepth(F.depth - 1)
      .setVisible(false);
    this._drawArrow();
  }

  /** Shows the hand and the arrow (they follow the cage and the muzzle each frame). */
  show(): void {
    this._on = true;
    this._age = 0;
    if (!this._hand && this._scene.textures.exists(SPRITE_KEYS.hintHand)) {
      const h = this._scene.add
        .image(0, 0, SPRITE_KEYS.hintHand)
        .setDepth(F.depth + 1)
        .setOrigin(HAND_TIP.x, HAND_TIP.y)
        .setAlpha(0);
      h.setScale((HAND_DISPLAY_HEIGHT * F.handScale) / h.height);
      this._hand = h;
    }
    this._arrow.setVisible(true).setAlpha(0);
  }

  /** One frame: the hand's gesture, the arrow between muzzle and cage, the aim line while `aiming`. */
  update(dtMs: number, cage: Pt & { r: number }, muzzle: Pt, aiming: boolean): void {
    if (!this._on) return;
    this._age += dtMs;
    const dx = cage.x - muzzle.x;
    const dy = cage.y - muzzle.y;
    const len = Math.max(1, Math.hypot(dx, dy));
    const ux = dx / len;
    const uy = dy / len;
    const fadeIn = Math.min(1, this._age / 200);
    this._placeHand(cage, muzzle, ux, uy, fadeIn);
    // The arrow sits between them, nudging toward the cage and back.
    const slide = 0.5 + 0.5 * Math.sin((this._age / 1000) * Math.PI * 2 * 1.2);
    const along = 0.46 + 0.06 * slide;
    this._arrow
      .setPosition(muzzle.x + dx * along, muzzle.y + dy * along)
      .setRotation(Math.atan2(uy, ux))
      .setAlpha(fadeIn * (0.75 + 0.25 * slide));
    this._drawLine(aiming, muzzle, cage, ux, uy, len);
  }

  private _placeHand(
    cage: Pt & { r: number },
    muzzle: Pt,
    ux: number,
    uy: number,
    a: number,
  ): void {
    const h = this._hand;
    if (!h) return;
    if (this._sling) {
      // Pull straight back from the pouch, hold, let go (the hand vanishes as the band snaps), again.
      const cycle = F.pullMs + F.holdMs + 300;
      const t = this._age % cycle;
      const k = t < F.pullMs ? Phaser.Math.Easing.Quadratic.Out(t / F.pullMs) : 1;
      const gone = t > F.pullMs + F.holdMs;
      h.setPosition(muzzle.x - ux * F.pullPx * k, muzzle.y - uy * F.pullPx * k + 20);
      h.setAlpha(gone ? 0 : a);
      return;
    }
    // A press on the cage, fingertip on its lower middle.
    const t = (this._age % (F.pressMs * 2)) / F.pressMs;
    const press = t < 1 ? t : 2 - t;
    h.setPosition(cage.x, cage.y + cage.r * 0.25 + F.pressPx * (1 - press));
    h.setAlpha(a);
  }

  private _drawArrow(): void {
    const g = this._arrow.clear();
    // A fat rounded chevron pointing along +x.
    g.lineStyle(24, COLOUR.ink, 0.9);
    g.beginPath()
      .moveTo(-ARROW_LEN / 2, -ARROW_W)
      .lineTo(ARROW_LEN / 2, 0)
      .lineTo(-ARROW_LEN / 2, ARROW_W)
      .strokePath();
    g.lineStyle(14, COLOUR.sunnyGold, 1);
    g.beginPath()
      .moveTo(-ARROW_LEN / 2, -ARROW_W)
      .lineTo(ARROW_LEN / 2, 0)
      .lineTo(-ARROW_LEN / 2, ARROW_W)
      .strokePath();
  }

  private _drawLine(
    on: boolean,
    m: Pt,
    c: Pt & { r: number },
    ux: number,
    uy: number,
    len: number,
  ): void {
    if (!on) {
      if (this._line.visible) this._line.setVisible(false).clear();
      return;
    }
    const g = this._line.setVisible(true).clear();
    const end = Math.max(0, len - c.r * 0.5);
    const shift = (this._age / 12) % DOT_GAP;
    for (let d = 40 + shift; d < end; d += DOT_GAP) {
      const x = m.x + ux * d;
      const y = m.y + uy * d;
      g.fillStyle(COLOUR.ink, 0.8).fillCircle(x, y, DOT_R + 2);
      g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(x, y, DOT_R);
    }
  }

  /** Puts the hand and arrow away (the aim line too). */
  hide(): void {
    this._on = false;
    this._hand?.setAlpha(0);
    this._arrow.setVisible(false);
    this._line.setVisible(false).clear();
  }

  destroy(): void {
    this._hand?.destroy();
    this._hand = null;
    this._arrow.destroy();
    this._line.destroy();
  }
}
