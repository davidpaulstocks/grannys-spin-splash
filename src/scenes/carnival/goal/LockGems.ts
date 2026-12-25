/**
 * The three gems of the premium padlock (pink, blue, mint): one in its socket for each lock still holding
 * the singer, there from the start. When a lock breaks its gem is knocked out: it flies up and away,
 * spinning and fading (the padlock's own burst rules), and its socket stays empty (owner, 2026-12-25: a
 * gem set at each lock read as a lock being added). The gems ride the padlock's pose (its swell, its
 * wobble) and step back when the padlock goes.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { BURST } from './goal.data';
import { PADLOCK_GEM_SHARE, PADLOCK_SOCKETS } from './padlockArt.data';
import { PADLOCK_ART } from './padlockPictures';
import { burstFlights, flightAt, onLock, type Flight, type LockPose } from './padlockRules';

export class LockGems {
  private readonly _imgs: Phaser.GameObjects.Image[];
  /** Whether each gem is in its socket. */
  private readonly _in: boolean[];
  /** A gem knocked out: its flight and how far through it (0 to 1), else null. */
  private readonly _out: ({ f: Flight; t: number } | null)[];

  constructor(private readonly _scene: Phaser.Scene) {
    this._imgs = PADLOCK_ART.gems.map(() => _scene.add.image(0, 0, '__DEFAULT').setVisible(false));
    this._in = this._imgs.map(() => false);
    this._out = this._imgs.map(() => null);
  }

  /** One frame: the first `left` gems in their sockets on a padlock at `pose`, the others knocked out, drawn at `depth`. */
  update(dtMs: number, pose: LockPose, left: number, depth: number, alpha: number): void {
    this._imgs.forEach((img, i) => {
      const socket = PADLOCK_SOCKETS[i];
      const key = PADLOCK_ART.gems[i] ?? '';
      if (!socket || !this._scene.textures.exists(key)) {
        img.setVisible(false);
        return;
      }
      if (img.texture.key !== key) img.setTexture(key);
      const side = PADLOCK_GEM_SHARE * pose.h;
      if (i < left) {
        this._in[i] = true;
        this._out[i] = null;
        const at = onLock(pose, socket.x, socket.y);
        img
          .setVisible(true)
          .setPosition(at.x, at.y)
          .setDisplaySize(side, side)
          .setRotation(pose.angle)
          .setAlpha(alpha)
          .setDepth(depth);
        return;
      }
      if (this._in[i]) {
        // Knocked out this frame: it flies from its socket.
        this._in[i] = false;
        const gemW = (PADLOCK_GEM_SHARE * pose.h) / Math.max(1, pose.w);
        const part = { ...socket, w: gemW, h: PADLOCK_GEM_SHARE, lift: BURST.gemLift, spin: 1 };
        const f = burstFlights(pose, [part], LOW_POWER)[0];
        this._out[i] = f ? { f, t: 0 } : null;
      }
      const out = this._out[i];
      if (!out) {
        img.setVisible(false);
        return;
      }
      out.t += dtMs / BURST.ms;
      if (out.t >= 1) {
        this._out[i] = null;
        img.setVisible(false);
        return;
      }
      const at = flightAt(out.f, out.t);
      img
        .setVisible(true)
        .setPosition(at.x, at.y)
        .setDisplaySize(side, side)
        .setRotation(at.angle)
        .setAlpha(alpha * at.alpha)
        .setDepth(depth);
    });
  }

  /** Hides the gems (they keep whether they are in). */
  hide(): void {
    for (const img of this._imgs) img.setVisible(false);
    this._out.fill(null);
  }

  /** Removes the gems' pictures (the scene is closing). */
  destroy(): void {
    for (const img of this._imgs) img.destroy();
  }
}
