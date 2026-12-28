/**
 * Light baked onto a painting, once a picture: a warm edge and glow from the upper left, a cool shade
 * round the lower right, so a flat cut-out looks puffed. The blends leave the ink outline dark. The
 * baked pictures belong to the scene: they go when it does, so no world adds to what a phone holds.
 */

import type Phaser from 'phaser';

import { VOLUME } from './depth.data';

const SUFFIX = '__vol';
type Ctx = CanvasRenderingContext2D;

function sheet(w: number, h: number): Ctx | null {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  // Kept in ordinary memory: it is drawn once and handed to the graphics chip.
  return c.getContext('2d', { willReadFrequently: true });
}

export class VolumeBake {
  private readonly _done = new Map<string, string | null>();
  private _budget = 0;
  /** Ms spent, for the read-out. */
  spentMs = 0;

  constructor(private readonly _scene: Phaser.Scene) {}

  get count(): number {
    return this._done.size;
  }

  /** A new frame: one picture may be baked in it. */
  frame(): void {
    this._budget = 1;
  }

  /** The lit picture of `key`, or null while it has none (not baked yet, or it cannot be). */
  keyFor(key: string): string | null {
    const had = this._done.get(key);
    if (had !== undefined) return had;
    if (this._budget <= 0) return null;
    this._budget--;
    const t0 = performance.now();
    const made = this._bake(key);
    this.spentMs += performance.now() - t0;
    this._done.set(key, made);
    return made;
  }

  private _bake(key: string): string | null {
    const tm = this._scene.textures;
    if (key.endsWith(SUFFIX) || !tm.exists(key)) return null;
    const src = tm.getFrame(key).source.image as unknown;
    if (!(src instanceof HTMLImageElement || src instanceof HTMLCanvasElement)) return null;
    const { width: w, height: h } = src;
    if (!w || !h || Math.max(w, h) > VOLUME.maxPx) return null;
    const out = sheet(w, h);
    const tmp = sheet(w, h);
    if (!out || !tmp) return null;
    paint(out, tmp, src, w, h);
    const name = key + SUFFIX;
    if (tm.exists(name)) tm.remove(name);
    tm.addCanvas(name, out.canvas);
    return name;
  }

  destroy(): void {
    for (const k of this._done.values())
      if (k && this._scene.textures.exists(k)) this._scene.textures.remove(k);
    this._done.clear();
  }
}

/** The part of the silhouette within (dx, dy) of its edge on that side, in `colour`. */
function edge(
  tmp: Ctx,
  src: CanvasImageSource,
  w: number,
  h: number,
  d: number,
  rgb: string,
): void {
  tmp.globalCompositeOperation = 'copy';
  tmp.drawImage(src, 0, 0);
  tmp.globalCompositeOperation = 'source-in';
  tmp.fillStyle = `rgb(${rgb})`;
  tmp.fillRect(0, 0, w, h);
  tmp.globalCompositeOperation = 'destination-out';
  tmp.drawImage(src, d, d);
}

function paint(out: Ctx, tmp: Ctx, src: CanvasImageSource, w: number, h: number): void {
  const k = Math.max(w, h) / VOLUME.base;
  out.drawImage(src, 0, 0);
  const lay = (blend: GlobalCompositeOperation, alpha: number): void => {
    out.globalCompositeOperation = blend;
    out.globalAlpha = alpha;
    out.drawImage(tmp.canvas, 0, 0);
  };
  for (const [d, a] of VOLUME.shade) {
    edge(tmp, src, w, h, -d * k, VOLUME.cool);
    lay('multiply', a);
  }
  const g = VOLUME.glow;
  const round = tmp.createRadialGradient(g.x * w, g.y * h, 0, g.x * w, g.y * h, g.r * w);
  round.addColorStop(0, `rgba(${VOLUME.warm}, 1)`);
  round.addColorStop(1, `rgba(${VOLUME.warm}, 0)`);
  tmp.globalCompositeOperation = 'copy';
  tmp.drawImage(src, 0, 0);
  tmp.globalCompositeOperation = 'source-in';
  tmp.fillStyle = round;
  tmp.fillRect(0, 0, w, h);
  lay('soft-light', g.alpha);
  for (const [d, a] of VOLUME.lit) {
    edge(tmp, src, w, h, d * k, VOLUME.warm);
    lay('overlay', a);
  }
  out.globalAlpha = 1;
  // Whatever the blends did at the soft edge, the picture keeps its own outline.
  out.globalCompositeOperation = 'destination-in';
  out.drawImage(src, 0, 0);
}
