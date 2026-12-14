/**
 * Depth cues for the wall (report section 10, step 1): a soft ground shadow under every instrument
 * that is smaller and lighter the further its row. One baked ellipse, pooled, following moving
 * instruments; and the lead markers: a small gold chevron ahead of each moving instrument, where it
 * will be as the water arrives.
 */

import type Phaser from 'phaser';

import type { Spinner } from '../../../entities/spinner/Spinner';
import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';

const KEY = { shadow: 'depth-shadow', lead: 'lead-marker', haze: 'depth-haze' } as const;
const DEPTH = 8;
/** How far ahead the lead marker looks, seconds (about a drop's flight). */
const LEAD_SECONDS = 0.45;

export class DepthShadows {
  private readonly _shadows: Phaser.GameObjects.Image[] = [];
  private readonly _leads: Phaser.GameObjects.Image[] = [];
  private readonly _hazes: Phaser.GameObjects.Image[] = [];

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _spinners: () => readonly Spinner[],
  ) {
    bakeGraphics(_scene, KEY.shadow, 60, (g) => {
      g.fillStyle(COLOUR.ink, 1).fillEllipse(0, 0, 100, 28);
    });
    bakeGraphics(_scene, KEY.haze, 52, (g) => {
      g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 0, 50);
    });
    bakeGraphics(_scene, KEY.lead, 14, (g) => {
      g.fillStyle(COLOUR.sunnyGold, 1).fillTriangle(-9, -10, -9, 10, 10, 0);
      g.lineStyle(3, COLOUR.ink, 1).strokeTriangle(-9, -10, -9, 10, 10, 0);
    });
    _scene.events.once('shutdown', () => this.destroy());
  }

  /** One frame: lay a shadow under each instrument and a lead marker ahead of each moving one. */
  update(): void {
    const list = this._spinners();
    list.forEach((s, i) => {
      const shadow = (this._shadows[i] ??= this._scene.add.image(0, 0, KEY.shadow).setDepth(DEPTH));
      const near = s.def.depthFill ?? 1;
      shadow
        .setVisible(s.def.depthFill !== undefined)
        .setPosition(s.x, s.y + s.def.r * 1.05)
        .setScale(BAKED_SCALE * (s.def.r / 50) * 1.1)
        .setAlpha(0.1 + 0.18 * ((near - 0.7) / 0.3));
      // Far rows wear a thin veil of the backdrop's own light, so they read as further away.
      const haze = (this._hazes[i] ??= this._scene.add.image(0, 0, KEY.haze));
      haze
        .setDepth(s.depth + 0.5)
        .setVisible(s.def.depthFill !== undefined && near < 1)
        .setPosition(s.x, s.y)
        .setScale(BAKED_SCALE * (s.def.r / 50))
        .setAlpha(Math.min(0.35, (1 - near) * 1.4));
      const lead = s.leadX(LEAD_SECONDS);
      const marker = (this._leads[i] ??= this._scene.add
        .image(0, 0, KEY.lead)
        .setDepth(DEPTH + 40)
        .setVisible(false));
      if (lead === null) {
        marker.setVisible(false);
        return;
      }
      marker
        .setVisible(true)
        .setPosition(lead, s.y - s.def.r - 14)
        .setScale(BAKED_SCALE)
        .setAngle(lead >= s.x ? 90 : -90);
    });
    for (let i = list.length; i < this._shadows.length; i++) {
      this._shadows[i]?.setVisible(false);
      this._leads[i]?.setVisible(false);
      this._hazes[i]?.setVisible(false);
    }
  }

  destroy(): void {
    for (const i of [...this._shadows, ...this._leads, ...this._hazes]) i.destroy();
  }
}
