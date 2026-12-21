/** The return's pop and the steady glow behind a returned musician. Cast/ scales the musician; this adds the ring and the light. */

import type Phaser from 'phaser';

import { addBaked, BAKED_SCALE } from '../../../utils/bake';
import { RESTORE_DEPTH } from '../restore.data';
import type { CalmPort, CastMember } from '../restore.types';
import {
  CALM_KEYS,
  GLOW_ALPHA,
  GLOW_HALF_PX,
  GLOW_IN_MS,
  GLOW_RADII,
  POP_DEPTH_OFFSET,
  POP_RING_ALPHA,
  POP_RING_FROM,
  POP_RING_HALF_PX,
  POP_RING_MS,
  POP_RING_TO,
} from './calm.data';

const GLOW_TINT = 0xffe9a8;
const RING_TINT = 0xffc93c;

export class BackPop {
  private readonly _glows: Phaser.GameObjects.Image[] = [];

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _calm: CalmPort,
  ) {}

  /** A musician came back: a ring opens from it (one attention slot, if free) and a soft glow stays behind it for good. */
  back(member: CastMember): void {
    this._glow(member);
    if (!this._calm.request('pop')) return;
    const ring = addBaked(this._scene, CALM_KEYS.popRing)
      .setPosition(member.x, member.y)
      .setDepth(RESTORE_DEPTH.cast + POP_DEPTH_OFFSET)
      .setTint(RING_TINT)
      .setAlpha(POP_RING_ALPHA);
    const unit = (member.r / POP_RING_HALF_PX) * BAKED_SCALE;
    ring.setScale(unit * POP_RING_FROM);
    this._scene.tweens.add({
      targets: ring,
      scale: unit * POP_RING_TO,
      alpha: 0,
      duration: POP_RING_MS,
      ease: 'Quad.easeOut',
      onComplete: () => {
        ring.destroy();
        this._calm.release('pop');
      },
    });
  }

  /** Takes the glows down. */
  destroy(): void {
    for (const glow of this._glows) glow.destroy();
    this._glows.length = 0;
  }

  private _glow(member: CastMember): void {
    const glow = addBaked(this._scene, CALM_KEYS.glow)
      .setPosition(member.x, member.y)
      .setDepth(RESTORE_DEPTH.cast - POP_DEPTH_OFFSET)
      .setTint(GLOW_TINT)
      .setAlpha(0);
    const size = ((member.r * GLOW_RADII) / GLOW_HALF_PX) * BAKED_SCALE;
    glow.setScale(size * 0.6);
    this._glows.push(glow);
    this._scene.tweens.add({
      targets: glow,
      alpha: GLOW_ALPHA,
      scale: size,
      duration: GLOW_IN_MS,
      ease: 'Quad.easeOut',
    });
  }
}
