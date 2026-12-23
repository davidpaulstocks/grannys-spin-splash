/**
 * The way into the Line-Up from play: a small "N/90" pill under the next launcher's ring by the gold
 * bar. The owner, 2026-12-23: "We just paused the game by mistake by pressing the blaster icon". So
 * the ring and the bar no longer open anything, and the pill opens the Line-Up only when it is held
 * (`HOLD_MS`, about a third of a second) while a gold ring fills round it (`ui/hold/pressHold.ts`).
 * Its zone claims the pointer so the press never starts a sling pull; a quick tap on it is handed
 * back to play as an ordinary throw (`onTap`), so a child tapping near the top is never stopped.
 * The game is paused only when the hold completes. It goes where the bar goes and steps aside with it.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import {
  holdDue,
  holdMove,
  holdProgress,
  holdRelease,
  holdStart,
  type Hold,
} from '../../../ui/hold/pressHold';
import { claim, unclaim } from '../controls/schemeTypes';

const KEY = 'lineup-pip';
const PILL_W = 92;
const PILL_H = 38;
/** The press zone (a finger's width, the pill's height and a little more: it never reaches the ring above). */
const ZONE_W = 112;
const ZONE_H = 64;
/** How far under the ring's bottom edge the pill's centre sits. */
const BELOW_PX = 24;
/** The hold ring's radius and thickness. */
const RING_R = 56;
const RING_PX = 9;
const DEPTH = 69;
/** A hold survives the pip hiding for this long, ms. */
const HIDE_CANCEL_MS = 900;
/** The pulse as an old launcher lands in it: how big, how long, ms. */
const PULSE_SCALE = 1.25;
const PULSE_MS = 320;

export class LineUpPip {
  private readonly _pill: Phaser.GameObjects.Image;
  private readonly _text: Phaser.GameObjects.Text;
  private readonly _zone: Phaser.GameObjects.Zone;
  private readonly _ring: Phaser.GameObjects.Graphics;
  private _shown = '';
  private _hold: Hold | null = null;
  private _drawn = -1;
  /** When it last stepped aside (-1 while shown). */
  private _hiddenAt = -1;
  private readonly _move = (p: Phaser.Input.Pointer): void => {
    if (this._hold && p.id === this._hold.id) this._hold = holdMove(this._hold, p.worldX, p.worldY);
  };
  private readonly _up = (p: Phaser.Input.Pointer): void => {
    const h = this._hold;
    if (!h || p.id !== h.id) return;
    this._hold = null;
    unclaim(p.id);
    this._paintRing(0);
    this._pill.setScale(BAKED_SCALE);
    const kind = holdRelease(h, this._scene.time.now);
    if (kind === 'tap' || kind === 'slide') this._onTap(p);
  };

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _onOpen: (from: { x: number; y: number }) => void,
    /** A quick tap on the pill: play's own tap-throw at the pointer. */
    private readonly _onTap: (p: Phaser.Input.Pointer) => void,
  ) {
    bakeGraphicsRect(_scene, KEY, PILL_W / 2 + 3, PILL_H / 2 + 3, (g) => {
      const r = PILL_H / 2;
      g.fillStyle(COLOUR.ink, 0.9).fillRoundedRect(-PILL_W / 2, -PILL_H / 2, PILL_W, PILL_H, r);
      g.lineStyle(3, COLOUR.sunnyGold, 1).strokeRoundedRect(
        -PILL_W / 2 + 2,
        -PILL_H / 2 + 2,
        PILL_W - 4,
        PILL_H - 4,
        r - 2,
      );
    });
    this._pill = _scene.add.image(0, 0, KEY).setScale(BAKED_SCALE).setDepth(DEPTH);
    this._text = _scene.add
      .text(0, 0, '', textStyle('menuBody', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink))
      .setOrigin(0.5)
      .setDepth(DEPTH + 1);
    this._ring = _scene.add.graphics().setDepth(DEPTH + 2);
    this._zone = _scene.add.zone(0, 0, ZONE_W, ZONE_H).setDepth(DEPTH).setInteractive();
    this._zone.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this._hold) return;
      claim(p.id);
      this._hold = holdStart(p.id, p.worldX, p.worldY, _scene.time.now);
    });
    _scene.input.on('pointermove', this._move);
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
    this._ring.setPosition(at.x, py).setVisible(visible);
    this._zone.setPosition(at.x, py + (ZONE_H - PILL_H) / 2 - 4);
    if (this._zone.input) this._zone.input.enabled = visible;
    const now = this._scene.time.now;
    if (visible) this._hiddenAt = -1;
    else if (this._hiddenAt < 0) this._hiddenAt = now;
    // A blink of hiding (a hit-stop, a coin burst) keeps the hold; the Line-Up never opens while hidden,
    // and a hold hidden for longer is let go.
    if (!visible) {
      if (this._hold && now - this._hiddenAt > HIDE_CANCEL_MS) {
        unclaim(this._hold.id);
        this._hold = null;
        this._paintRing(0);
      }
      return;
    }
    this._tick(at.x, py);
  }

  /** Where the pill is (also while it is stepped aside for a moment): a won launcher's old one flies here. */
  point(): { x: number; y: number } {
    return { x: this._pill.x, y: this._pill.y };
  }

  /** A swell and back (the old launcher has arrived in the collection): 1.25 over 320 ms. */
  pulse(): void {
    if (this._hold) return;
    this._scene.tweens.add({
      targets: this._text,
      scale: { from: 1, to: PULSE_SCALE },
      duration: PULSE_MS / 2,
      yoyo: true,
      ease: 'Quad.Out',
      onUpdate: () => this._pill.setScale(BAKED_SCALE * this._text.scale),
      onComplete: () => {
        this._pill.setScale(BAKED_SCALE);
        this._text.setScale(1);
      },
    });
  }

  /** The hold, each frame: the ring fills and the pill swells; full, the Line-Up opens. */
  private _tick(x: number, y: number): void {
    const h = this._hold;
    if (!h) return;
    const now = this._scene.time.now;
    const k = holdProgress(h, now);
    this._paintRing(k);
    this._pill.setScale(BAKED_SCALE * (1 + 0.15 * k));
    if (!holdDue(h, now)) return;
    // The finger is still down, but its release lands in the Line-Up (this scene pauses): let it go now.
    this._hold = null;
    unclaim(h.id);
    this._paintRing(0);
    this._pill.setScale(BAKED_SCALE);
    this._onOpen({ x, y });
  }

  /** The ring filling clockwise from the top (redrawn only while a hold is under way). */
  private _paintRing(k: number): void {
    const step = Math.round(k * 40);
    if (step === this._drawn) return;
    this._drawn = step;
    const g = this._ring.clear();
    if (k <= 0) return;
    g.lineStyle(RING_PX + 6, COLOUR.ink, 0.8).strokeCircle(0, 0, RING_R);
    g.lineStyle(RING_PX, COLOUR.sunnyGold, 1);
    g.beginPath();
    g.arc(0, 0, RING_R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k, false);
    g.strokePath();
  }

  destroy(): void {
    this._scene.input.off('pointermove', this._move);
    this._scene.input.off('pointerup', this._up);
    this._scene.input.off('pointerupoutside', this._up);
    this._pill.destroy();
    this._text.destroy();
    this._ring.destroy();
    this._zone.destroy();
  }
}
