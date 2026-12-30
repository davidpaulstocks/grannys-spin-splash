/** Prints a small 3D scene into one of the game's own pictures, a little at a time: drawn once off the screen, read back without waiting for the chip, and turned into bytes a few rows a frame. */

import type Phaser from 'phaser';
import {
  DataUtils,
  DirectionalLight,
  HalfFloatType,
  OrthographicCamera,
  Scene,
  WebGLRenderTarget,
  type WebGLRenderer,
} from 'three';

import { TOON } from '../../r3d.data';

const nextFrame = (): Promise<unknown> => new Promise((r) => requestAnimationFrame(r));

/** Half floats as the renderer leaves them (linear) to the byte a screen shows. */
let shown: Uint8ClampedArray | null = null;
function byteOf(): Uint8ClampedArray {
  if (shown) return shown;
  shown = new Uint8ClampedArray(65536);
  for (let i = 0; i < 0x7c00; i++) {
    const v = DataUtils.fromHalfFloat(i);
    shown[i] = 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
  }
  return shown;
}

export class Press {
  readonly scene = new Scene();
  private readonly _cam: OrthographicCamera;
  private _target: WebGLRenderTarget | null = null;
  private _over = false;

  /** A sheet of `columns` by `rows` squares, one unit each, `cell` px each. */
  constructor(
    private readonly _game: Phaser.Scene,
    private readonly _gl: WebGLRenderer,
    columns: number,
    rows: number,
    cell: number,
    private readonly _rowsAFrame: number,
    private readonly _w = columns * cell,
    private readonly _h = rows * cell,
  ) {
    this._cam = new OrthographicCamera(0, columns, rows, 0, 0.1, 20);
    this._cam.position.z = 10;
    const light = new DirectionalLight(0xffffff, Math.PI);
    light.position.set(TOON.light.x, TOON.light.y, TOON.light.z);
    this.scene.add(light);
  }

  get over(): boolean {
    return this._over;
  }

  /** What stands in `scene` now as the game's picture `key`; null when the press was put away meanwhile. `drawn` is called once the scene is no longer needed. */
  async print(
    key: string,
    drawn: () => void,
  ): Promise<{ tex: Phaser.Textures.CanvasTexture; px: Uint8ClampedArray } | null> {
    const [W, H] = [this._w, this._h];
    const half = new Uint16Array(W * H * 4);
    try {
      this._target ??= new WebGLRenderTarget(W, H, { type: HalfFloatType, samples: 4 });
      this._gl.setRenderTarget(this._target);
      const ready = this._gl.compileAsync(this.scene, this._cam);
      this._gl.setRenderTarget(null);
      await ready;
      if (this._over || !this._target) return null;
      const was = this._gl.getClearAlpha();
      this._gl.setClearAlpha(0);
      this._gl.setRenderTarget(this._target);
      this._gl.render(this.scene, this._cam);
      this._gl.setRenderTarget(null);
      this._gl.setClearAlpha(was);
      await this._gl.readRenderTargetPixelsAsync(this._target, 0, 0, W, H, half);
    } finally {
      drawn();
    }
    if (this._over) return null;
    const out = await this._bytes(half);
    if (this._over) return null;
    const tex = this._game.textures.createCanvas(key, W, H);
    if (!tex) return null;
    tex.getContext().putImageData(out, 0, 0);
    return { tex, px: out.data };
  }

  private async _bytes(half: Uint16Array): Promise<ImageData> {
    const [W, H] = [this._w, this._h];
    const byte = byteOf();
    const out = new ImageData(W, H);
    for (let y = 0; y < H; y++) {
      // A few rows a frame: all at once is a frame a slow phone would show.
      if (y % this._rowsAFrame === this._rowsAFrame - 1) await nextFrame();
      for (let x = 0; x < W; x++) {
        const from = ((H - 1 - y) * W + x) * 4;
        const to = (y * W + x) * 4;
        const solid = DataUtils.fromHalfFloat(half[from + 3] ?? 0);
        if (solid <= 0) continue;
        for (let i = 0; i < 3; i++) {
          const v = half[from + i] ?? 0;
          // An edge is half see-through: its colour is taken out of the darkness round it.
          out.data[to + i] =
            byte[solid > 0.99 ? v : DataUtils.toHalfFloat(DataUtils.fromHalfFloat(v) / solid)] ?? 0;
        }
        out.data[to + 3] = Math.min(1, solid) * 255;
      }
    }
    return out;
  }

  destroy(): void {
    this._over = true;
    this._target?.dispose();
    this._target = null;
  }
}
