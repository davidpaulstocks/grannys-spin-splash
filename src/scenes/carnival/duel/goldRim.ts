/**
 * The gold rim: one look that means "hit this now" (package D1). It is baked once from a picture's own
 * outline, so it fits a pumpkin and an anchor alike, and shown as one more picture just behind it.
 */

import type Phaser from 'phaser';

import { GOLD } from './return.data';
import { rimBeat } from './returnRules';

const STEPS = 20;

/** The rim of picture `key`, baked on first use, shown at the picture's own scale. Null when it cannot be made. */
export function goldRimTexture(scene: Phaser.Scene, key: string): string | null {
  const out = `gold_rim_${key}`;
  if (scene.textures.exists(out)) return out;
  const frame = scene.textures.getFrame(key);
  if (!frame) return null;
  const w = frame.cutWidth;
  const h = frame.cutHeight;
  const pad = Math.ceil(Math.max(w, h) * GOLD.rimShare);
  const tex = scene.textures.createCanvas(out, w + pad * 2, h + pad * 2);
  if (!tex) return null;
  const c = tex.getContext();
  const src = frame.source.image as CanvasImageSource;
  for (let i = 0; i < STEPS; i++) {
    const a = (i / STEPS) * Math.PI * 2;
    const x = pad + Math.cos(a) * pad * 0.94;
    const y = pad + Math.sin(a) * pad * 0.94;
    c.drawImage(src, frame.cutX, frame.cutY, w, h, x, y, w, h);
  }
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = `#${GOLD.tint.toString(16).padStart(6, '0')}`;
  c.fillRect(0, 0, w + pad * 2, h + pad * 2);
  tex.refresh();
  return out;
}

export interface RimSpot {
  readonly x: number;
  readonly y: number;
  readonly rotation: number;
  readonly flipX: boolean;
  /** The picture's own scale. */
  readonly scale: number;
  readonly depth: number;
}

export class GoldRim {
  private readonly _img: Phaser.GameObjects.Image | null;
  private _phase = 0;
  private _beat = { scale: 1, alpha: 1 };

  constructor(scene: Phaser.Scene, key: string) {
    const rim = goldRimTexture(scene, key);
    this._img = rim ? scene.add.image(0, 0, rim).setVisible(false) : null;
  }

  /** Starts its pulse again. */
  start(): void {
    this._phase = 0;
  }

  /** One frame of the pulse, `leftMs` of `warnMs` from the blow. */
  beat(leftMs: number, warnMs: number, dt: number): void {
    const b = rimBeat(this._phase, leftMs, warnMs, dt);
    this._phase = b.phase;
    this._beat = b;
  }

  show(at: RimSpot): void {
    this._img
      ?.setVisible(true)
      .setPosition(at.x, at.y)
      .setRotation(at.rotation)
      .setFlipX(at.flipX)
      .setScale(at.scale * this._beat.scale)
      .setAlpha(this._beat.alpha)
      .setDepth(at.depth);
  }

  hide(): void {
    this._img?.setVisible(false);
  }

  destroy(): void {
    this._img?.destroy();
  }
}
