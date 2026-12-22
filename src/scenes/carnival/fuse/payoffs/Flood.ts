/** The button's payoff: the machine backfires and the screen floods for twelve seconds; every shot pays triple and the band plays underwater. */

import Phaser from 'phaser';

import { audioOrchestra } from '../../../../audio/AudioOrchestra';
import { LOW_POWER } from '../../../../config';
import { BAKED_SCALE } from '../../../../utils/bake';
import { view } from '../../../../utils/view';
import { FUSE_ART } from '../fuseArt';
import { FLOOD } from '../fuses.data';
import type { FuseHost, Payoff } from '../fuseHost.types';
import { floodLevel } from './floodRules';

const PX_UNITS = 8;
const WOBBLE = 0.004;
const BUBBLE_SPEED_MIN = 0.6;

interface Bubble {
  img: Phaser.GameObjects.Image;
  speed: number;
  phase: number;
  x: number;
}

export class Flood implements Payoff {
  private _ms = 0;
  private _water: Phaser.GameObjects.Image | null = null;
  private readonly _bubbles: Bubble[] = [];

  constructor(private readonly _host: FuseHost) {}

  start(): void {
    const scene = this._host.scene;
    this._host.state.payMul = FLOOD.payMul;
    audioOrchestra.setFullness(0);
    this._water = scene.add
      .image(view.left, view.bottom, FUSE_ART.px)
      .setOrigin(0, 1)
      .setDepth(FLOOD.depth)
      .setTint(FLOOD.tint)
      .setAlpha(FLOOD.alpha)
      .setScale((BAKED_SCALE * view.width) / (PX_UNITS * BAKED_SCALE), 0);
    for (let i = 0; i < FLOOD.bubbles; i++) {
      const x = view.left + Math.random() * view.width;
      this._bubbles.push({
        img: scene.add
          .image(x, view.bottom, FUSE_ART.bubble)
          .setDepth(FLOOD.depth + 1)
          .setScale(BAKED_SCALE * (0.8 + Math.random() * 1.2)),
        speed: BUBBLE_SPEED_MIN + Math.random(),
        phase: Math.random() * 6,
        x,
      });
    }
    this._host.fx().ring(view.centreX, view.bottom - 120, 5, FLOOD.tint);
    this._host.fx().kick(true);
    this._host.audio.accent('powerup');
  }

  update(dtMs: number): boolean {
    this._ms += dtMs;
    const level = floodLevel(this._ms);
    const h = (view.bottom - view.top) * FLOOD.topShare * level;
    const wob = Math.sin(this._ms * 0.004) * WOBBLE;
    this._water?.setScale(view.width / PX_UNITS, (h / PX_UNITS) * (1 + wob));
    for (const b of this._bubbles) {
      b.phase += dtMs * 0.004;
      const rise = b.speed * FLOOD.floatPxPerS * 3.4 * (dtMs / 1000);
      let y = b.img.y - rise;
      if (y < view.bottom - h) y = view.bottom - 10;
      b.img.setPosition(b.x + Math.sin(b.phase) * 14, y).setVisible(level > 0.05);
    }
    return this._ms >= FLOOD.totalMs;
  }

  destroy(): void {
    this._host.state.payMul = 1;
    audioOrchestra.setFullness(1);
    this._water?.destroy();
    this._water = null;
    for (const b of this._bubbles) b.img.destroy();
    this._bubbles.length = 0;
    if (!LOW_POWER) this._host.fx().ring(view.centreX, view.bottom - 40, 3, FLOOD.tint);
  }
}
