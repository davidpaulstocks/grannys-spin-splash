/**
 * What the player sees of the newer motions, baked once: the pendulum's pivot and its rope (redrawn
 * each frame from the pivot to the instrument), the ricochet's box, the figure-8's track, and the
 * toss's pad with a faint ring at its peak (the sweet spot to hit).
 */

import type Phaser from 'phaser';

import { BAKED_SCALE, addBaked, bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { PENDULUM_ROPE_PX } from './kinds.data';
import type { Body, SeatMotion } from './motion.types';
import { bakeFlyerArt, FLYER_KEY } from './wave/flyerArt';

const DEPTH = -48;
const ROPE_HALF = 40;
const ROPE_THICK = 2.5;
const PAD_HALF = 22;
const PEAK_RING_SCALE = 0.95;
const PEAK_RING_ALPHA = 0.4;
const TRACK_STEPS = 48;
const BOX_PAD = 10;
const KEY = { rope: 'mv-rope', pad: 'mv-pad', pivot: 'mv-pivot' } as const;

function bakeBase(scene: Phaser.Scene): void {
  bakeGraphicsRect(scene, KEY.rope, ROPE_HALF, ROPE_THICK + 1, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillRect(-ROPE_HALF, -ROPE_THICK, ROPE_HALF * 2, ROPE_THICK * 2);
    g.fillStyle(COLOUR.sunnyGold, 1).fillRect(
      -ROPE_HALF,
      -ROPE_THICK / 2,
      ROPE_HALF * 2,
      ROPE_THICK,
    );
  });
  bakeGraphicsRect(scene, KEY.pad, PAD_HALF, 9, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillEllipse(0, 0, PAD_HALF * 2, 16);
    g.fillStyle(COLOUR.sunnyGold, 1).fillEllipse(0, -1, PAD_HALF * 2 - 8, 11);
  });
  bakeGraphics(scene, KEY.pivot, 9, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, 8);
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, 5);
  });
}

function boxKey(scene: Phaser.Scene, rx: number, ry: number): string {
  const w = Math.round(rx + BOX_PAD);
  const h = Math.round(ry + BOX_PAD);
  const key = `mv-box-${w}-${h}`;
  bakeGraphicsRect(scene, key, w + 5, h + 5, (g) => {
    g.lineStyle(7, COLOUR.ink, 1).strokeRoundedRect(-w, -h, w * 2, h * 2, 12);
    g.lineStyle(3, COLOUR.cloud, 1).strokeRoundedRect(-w, -h, w * 2, h * 2, 12);
    for (const [cx, cy] of [
      [-w, -h],
      [w, -h],
      [w, h],
      [-w, h],
    ] as const) {
      g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(cx, cy, 4);
    }
  });
  return key;
}

function trackKey(scene: Phaser.Scene, rx: number, ry: number): string {
  const a = Math.round(rx);
  const b = Math.round(ry);
  const key = `mv-eight-${a}-${b}`;
  bakeGraphicsRect(scene, key, a + 6, b + 6, (g) => {
    for (const [width, colour] of [
      [7, COLOUR.ink],
      [3, COLOUR.cloud],
    ] as const) {
      g.lineStyle(width, colour, 1).beginPath();
      for (let k = 0; k <= TRACK_STEPS; k++) {
        const t = (k / TRACK_STEPS) * Math.PI * 2;
        const x = a * Math.sin(t);
        const y = b * Math.sin(2 * t);
        if (k === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.strokePath();
    }
  });
  return key;
}

export class KindMarks {
  private _images: Phaser.GameObjects.Image[] = [];
  private _ropes: { rope: Phaser.GameObjects.Image; seat: number; px: number; py: number }[] = [];

  constructor(private readonly _scene: Phaser.Scene) {
    bakeBase(_scene);
    bakeFlyerArt(_scene);
    _scene.events.once('shutdown', () => this.clear());
  }

  private _add(key: string, x: number, y: number, alpha = 0.92): Phaser.GameObjects.Image {
    const image = addBaked(this._scene, key).setPosition(x, y).setDepth(DEPTH).setAlpha(alpha);
    this._images.push(image);
    return image;
  }

  /** Draws the marks of the newer kinds in `plan` over `homes`. */
  build(plan: readonly (SeatMotion | null)[], homes: readonly Body[]): void {
    this.clear();
    plan.forEach((m, seat) => {
      const h = homes[seat];
      if (!m || !h) return;
      if (m.kind === 'ricochet') this._add(boxKey(this._scene, m.rx, m.ry), h.x, h.y);
      else if (m.kind === 'zigzag') this._add(trackKey(this._scene, m.rx, m.ry), h.x, h.y);
      else if (m.kind === 'toss') {
        this._add(KEY.pad, h.x, h.y + h.r * 0.95);
        this._add(FLYER_KEY.ring, h.x, h.y - m.ry, PEAK_RING_ALPHA).setScale(
          PEAK_RING_SCALE * BAKED_SCALE,
        );
      } else if (m.kind === 'pendulum') {
        const py = h.y - PENDULUM_ROPE_PX;
        this._add(KEY.pivot, h.x, py);
        const rope = this._add(KEY.rope, h.x, py);
        this._ropes.push({ rope, seat, px: h.x, py });
      }
    });
  }

  /** One frame: each rope runs from its pivot to where the instrument is. */
  update(positions: readonly ({ x: number; y: number } | null)[]): void {
    for (const r of this._ropes) {
      const p = positions[r.seat];
      if (!p) continue;
      const dx = p.x - r.px;
      const dy = p.y - r.py;
      r.rope
        .setPosition(r.px + dx / 2, r.py + dy / 2)
        .setRotation(Math.atan2(dy, dx))
        .setScale((Math.hypot(dx, dy) / (ROPE_HALF * 2)) * BAKED_SCALE, BAKED_SCALE);
    }
  }

  /** Takes the marks away. */
  clear(): void {
    for (const image of this._images) image.destroy();
    this._images = [];
    this._ropes = [];
  }
}
