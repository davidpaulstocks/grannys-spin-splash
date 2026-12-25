/**
 * Teaching the charge without a word: the first times a player holds a pull still for 0.4 s, the painted
 * hand appears beside the launcher's ring, pressed down and holding, pulsing gently while the ring fills,
 * so "keep holding" reads at a glance. It goes when the pull is let go; after the first full blast of the
 * session (or ever, by the save's `chargeFirstBlast`) it never shows again (and at most `MAX_SHOWS` times a
 * session before that). The looping demo of a pack is `ChargeDemo`.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { HAND_DISPLAY_HEIGHT } from '../../../ui/hand.data';
import { RING } from './charge.data';
import { fullBlastsEver } from './lessonState';

const SHOW_AFTER_MS = 400;
const MAX_SHOWS = 3;
const DEPTH = 80;

/** Across the session: shows so far, and whether a full blast has been fired. */
let shows = 0;
let learned = false;

export class ChargeTeach {
  private _img: Phaser.GameObjects.Image | null = null;
  private _counted = false;

  constructor(private readonly _scene: Phaser.Scene) {}

  /** The pull has been held still `stillMs` with the ring at `m` and the charge at `share`. */
  held(stillMs: number, m: { x: number; y: number }, share: number): void {
    if (
      learned ||
      fullBlastsEver() > 0 ||
      stillMs < SHOW_AFTER_MS ||
      !this._scene.textures.exists(SPRITE_KEYS.hintHand)
    )
      return;
    if (!this._img) {
      if (shows >= MAX_SHOWS) return;
      if (!this._counted) shows++;
      this._counted = true;
      const h = this._scene.add
        .image(0, 0, SPRITE_KEYS.hintHand)
        .setDepth(DEPTH)
        .setOrigin(0.3, 0.1);
      h.setScale((HAND_DISPLAY_HEIGHT * 0.8) / h.height).setAlpha(0);
      this._scene.tweens.add({ targets: h, alpha: 0.95, duration: 200 });
      this._img = h;
    }
    // Pressed down on the ring's right edge, pulsing a little deeper as the pressure rises.
    const press = 6 + 6 * Math.sin(this._scene.time.now / 160) * (0.4 + 0.6 * share);
    this._img.setPosition(m.x + RING.radiusPx * 0.75, m.y + RING.radiusPx * 0.35 + press);
  }

  /** The pull is over. */
  hide(): void {
    this._counted = false;
    const h = this._img;
    this._img = null;
    if (!h) return;
    this._scene.tweens.add({ targets: h, alpha: 0, duration: 160, onComplete: () => h.destroy() });
  }

  /** A full blast was fired: the lesson is learned for the session. */
  done(): void {
    learned = true;
    this.hide();
  }

  destroy(): void {
    this._img?.destroy();
    this._img = null;
  }
}
