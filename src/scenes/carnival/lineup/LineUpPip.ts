/**
 * The way into the Line-Up from play: a small icon of fanned cards, with no number, left of the hearts
 * (`hud/hudLayout.collectionLayout`). It was an "N/90" pill under the next launcher's ring, and the
 * owner read it as progress toward the next launcher (2026-12-23: "it says I've got 15 points towards
 * the next blaster, but as I earn gold I make no visible progress"): the only number by the ring is
 * money now. The owner, 2026-12-23: "We just paused the game by mistake by pressing the blaster icon". So
 * the ring and the bar no longer open anything, and the pill opens the Line-Up only when it is held
 * (`HOLD_MS`, about a third of a second) while a gold ring fills round it (`ui/hold/pressHold.ts`).
 * Its zone claims the pointer so the press never starts a sling pull; a quick tap on it is handed
 * back to play as an ordinary throw (`onTap`), so a child tapping near the top is never stopped.
 * The game is paused only when the hold completes. It steps aside with the bar.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import {
  holdDue,
  holdMove,
  holdProgress,
  holdRelease,
  holdStart,
  type Hold,
} from '../../../ui/hold/pressHold';
import { claim, unclaim } from '../controls/schemeTypes';

const KEY = 'lineup-cards';
/** The icon's drawn half size: three fanned cards about 44 px tall. */
const ICON_HALF = 30;
const CARD_W = 26;
const CARD_H = 36;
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
  private readonly _zone: Phaser.GameObjects.Zone;
  private readonly _ring: Phaser.GameObjects.Graphics;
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
    bakeGraphicsRect(_scene, KEY, ICON_HALF, ICON_HALF, (g) => {
      const card = (rot: number, dx: number, face: number): void => {
        const c = Math.cos(rot);
        const sn = Math.sin(rot);
        const pts = [
          [-CARD_W / 2, -CARD_H / 2],
          [CARD_W / 2, -CARD_H / 2],
          [CARD_W / 2, CARD_H / 2],
          [-CARD_W / 2, CARD_H / 2],
        ].map(([x = 0, y = 0]) => ({ x: dx + x * c - y * sn, y: 4 + x * sn + y * c }));
        g.lineStyle(7, COLOUR.ink, 1).strokePoints(pts, true);
        g.fillStyle(face, 1).fillPoints(pts, true);
      };
      card(-0.38, -9, COLOUR.waterBlue);
      card(0.38, 9, COLOUR.grannyPink);
      card(0, 0, COLOUR.cloud);
      g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 4, 7);
      g.lineStyle(3, COLOUR.ink, 1).strokeCircle(0, 4, 7);
    });
    this._pill = _scene.add.image(0, 0, KEY).setScale(BAKED_SCALE).setDepth(DEPTH);
    this._ring = _scene.add.graphics().setDepth(DEPTH + 2);
    this._zone = _scene.add.zone(0, 0, 64, 64).setDepth(DEPTH).setInteractive();
    this._zone.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this._hold) return;
      claim(p.id);
      this._hold = holdStart(p.id, p.worldX, p.worldY, _scene.time.now);
    });
    _scene.input.on('pointermove', this._move);
    _scene.input.on('pointerup', this._up);
    _scene.input.on('pointerupoutside', this._up);
  }

  /** Places it at `at` (its centre and its square press zone); hidden when `visible` is false. */
  update(at: { x: number; y: number; zone: number }, visible: boolean): void {
    this._pill.setPosition(at.x, at.y).setVisible(visible);
    this._ring.setPosition(at.x, at.y).setVisible(visible);
    this._zone.setPosition(at.x, at.y).setSize(at.zone, at.zone);
    if (this._zone.input) {
      this._zone.input.enabled = visible;
      const area = this._zone.input.hitArea as Phaser.Geom.Rectangle | undefined;
      area?.setTo(0, 0, at.zone, at.zone);
    }
    const py = at.y;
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
    const k = { s: 1 };
    this._scene.tweens.add({
      targets: k,
      s: PULSE_SCALE,
      duration: PULSE_MS / 2,
      yoyo: true,
      ease: 'Quad.Out',
      onUpdate: () => this._pill.setScale(BAKED_SCALE * k.s),
      onComplete: () => this._pill.setScale(BAKED_SCALE),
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
    this._ring.destroy();
    this._zone.destroy();
  }
}
