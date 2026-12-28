/**
 * The soft dark behind a creature: its own outline, small and blurred, made once a picture. Nothing
 * has a hard edge, so it reads as the air going dark behind a body and not as a second cut-out. The
 * pictures are tiny (they are drawn several times their size) and go when the scene does.
 */

import type Phaser from 'phaser';

import { SHADOW } from './depth.data';

const SUFFIX = '__soft';
const { blur, rings, spokes } = SHADOW.soft;

export interface Soft {
  readonly key: string;
  /** Multiply the painting's own scale by this to lay the soft one over it. */
  readonly scale: number;
}

function sheet(side: number): CanvasRenderingContext2D | null {
  const c = document.createElement('canvas');
  c.width = c.height = side;
  return c.getContext('2d', { willReadFrequently: true });
}

export class SoftShadows {
  private readonly _done = new Map<string, Soft | null>();
  private _budget = 0;

  constructor(private readonly _scene: Phaser.Scene) {}

  /** A new frame: one picture may be made in it. */
  frame(): void {
    this._budget = 1;
  }

  /** The soft shadow of `key`, made `fine` times larger than usual for a big body; null while it has none (not made yet, or it cannot be). */
  of(key: string, fine = 1): Soft | null {
    const had = this._done.get(key);
    if (had !== undefined) return had;
    if (this._budget <= 0) return null;
    this._budget--;
    const made = this._make(key, fine);
    this._done.set(key, made);
    return made;
  }

  private _make(key: string, fine: number): Soft | null {
    const tm = this._scene.textures;
    if (!tm.exists(key)) return null;
    const src = tm.getFrame(key).source.image as unknown;
    if (!(src instanceof HTMLImageElement || src instanceof HTMLCanvasElement)) return null;
    const { width: w, height: h } = src;
    const side = SHADOW.soft.side * fine;
    const c = w && h ? sheet(side) : null;
    if (!c) return null;
    const k = (SHADOW.soft.body * fine) / Math.max(w, h);
    const x = (side - w * k) / 2;
    const y = (side - h * k) / 2;
    // The outline laid over itself round a disc: faint at the rim of the disc, solid inside.
    c.globalAlpha = 1 / (rings * spokes * SHADOW.soft.thin);
    for (let r = 1; r <= rings; r++)
      for (let i = 0; i < spokes; i++) {
        const a = ((i + r / rings) / spokes) * Math.PI * 2;
        const d = (blur * r) / rings;
        c.drawImage(src, x + Math.cos(a) * d, y + Math.sin(a) * d, w * k, h * k);
      }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = `#${SHADOW.colour.toString(16).padStart(6, '0')}`;
    c.fillRect(0, 0, side, side);
    const name = key + SUFFIX;
    if (tm.exists(name)) tm.remove(name);
    tm.addCanvas(name, c.canvas);
    return { key: name, scale: 1 / k };
  }

  destroy(): void {
    for (const s of this._done.values())
      if (s && this._scene.textures.exists(s.key)) this._scene.textures.remove(s.key);
    this._done.clear();
  }
}
