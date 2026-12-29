/**
 * Creatures drawn above the field (the singer in the corner cage, the band's shelf, a golden creature
 * swooping over everything) wear pictures baked from their models: a short turn there and back, baked
 * once, a little at a time. The game goes on drawing them where it always did, so what is over and under
 * them never changes.
 */

import Phaser from 'phaser';
import {
  DataUtils,
  DirectionalLight,
  HalfFloatType,
  OrthographicCamera,
  Scene,
  WebGLRenderTarget,
  type WebGLRenderer,
} from 'three';

import { TOON } from '../r3d.data';
import { CREATURES, type CreatureId, type CreatureKind } from './cast.data';
import { CAST_IN_GOLD, CreatureBatch } from './CreatureBatch';
import type { CreatureShape } from './creatureShape';
import { CREATURE_INK_PX, PORTRAIT as P } from './creatures.data';
import type { Img } from './castList';
import type { Body } from './pictures';

const ROWS = P.frames / P.columns;
const [W, H] = [P.columns * P.cellPx, ROWS * P.cellPx];

export const portraitKey = (b: Body): string => `r3d_${b.id}_${b.face}${b.gold ? '_gold' : ''}`;

const SMALL = '_s';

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

export class Portraits {
  private readonly _scene = new Scene();
  private readonly _cam = new OrthographicCamera(0, P.columns, ROWS, 0, 0.1, 20);
  private readonly _made = new Set<string>();
  private _target: WebGLRenderTarget | null = null;
  private _busy = false;
  private _wait: number = P.every;
  private _over = false;

  constructor(
    private readonly _game: Phaser.Scene,
    private readonly _gl: WebGLRenderer,
    private readonly _shape: (id: CreatureId) => CreatureShape | undefined,
  ) {
    const light = new DirectionalLight(0xffffff, Math.PI);
    light.position.set(TOON.light.x, TOON.light.y, TOON.light.z);
    this._scene.add(light);
    this._cam.position.z = 10;
  }

  /** The baked picture's key when there is one; otherwise asks for it. */
  keyFor(b: Body): string | null {
    const key = portraitKey(b);
    if (this._game.textures.exists(key)) return key;
    const shape = this._shape(b.id);
    if (!shape || this._busy || this._wait > 0 || this._made.has(key)) return null;
    if (this._made.size >= P.most) return null;
    this._made.add(key);
    this._busy = true;
    this._bake(b, key, shape)
      .catch((err: unknown) => console.warn('[creatures3d] no portrait', key, err))
      .finally(() => {
        this._busy = false;
        this._wait = P.every;
      });
    return null;
  }

  step(): void {
    if (this._wait > 0) this._wait--;
  }

  private async _bake(b: Body, key: string, shape: CreatureShape): Promise<void> {
    const kind: CreatureKind = CREATURES[b.id];
    const batch = new CreatureBatch(kind, shape, this._scene, true);
    batch.begin(
      { width: P.columns * P.inkAt * P.room, height: ROWS * P.inkAt * P.room },
      CREATURE_INK_PX.near,
    );
    const raise = kind.poses?.[b.face]?.raise ?? 0;
    for (let i = 0; i < P.frames; i++) {
      const k = (i / (P.frames - 1)) * 2 - 1;
      const size = 1 / P.room;
      batch.add({
        at: { x: (i % P.columns) + 0.5, y: ROWS - Math.floor(i / P.columns) - 0.5, z: 0 },
        wide: size,
        tall: size,
        deep: size,
        yaw: k * P.yaw,
        pitch: 0.05,
        roll: 0,
        swing: raise + Math.sin(k * Math.PI),
        face: b.face,
        solid: 1,
        tint: b.gold ? CAST_IN_GOLD : [1, 1, 1],
      });
    }
    batch.end();
    try {
      this._target ??= new WebGLRenderTarget(W, H, { type: HalfFloatType, samples: 4 });
      this._gl.setRenderTarget(this._target);
      const ready = this._gl.compileAsync(this._scene, this._cam);
      this._gl.setRenderTarget(null);
      await ready;
      if (this._over || !this._target) return;
      const was = this._gl.getClearAlpha();
      this._gl.setClearAlpha(0);
      this._gl.setRenderTarget(this._target);
      this._gl.render(this._scene, this._cam);
      this._gl.setRenderTarget(null);
      this._gl.setClearAlpha(was);
      const half = new Uint16Array(W * H * 4);
      await this._gl.readRenderTargetPixelsAsync(this._target, 0, 0, W, H, half);
      if (!this._over) await this._keep(key, half);
    } finally {
      batch.destroy();
    }
  }

  /** The sheet as one of the game's own textures. */
  private async _keep(key: string, half: Uint16Array): Promise<void> {
    const byte = byteOf();
    const out = new ImageData(W, H);
    for (let y = 0; y < H; y++) {
      // A few rows a frame: all at once is a frame a slow phone would show.
      if (y % P.rowsAFrame === P.rowsAFrame - 1) await nextFrame();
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
    if (this._over) return;
    const tex = this._game.textures.createCanvas(key, W, H);
    if (!tex) return;
    const c = tex.getContext();
    c.putImageData(out, 0, 0);
    this._cut(tex, P.cellPx);
    // Half as large for where it is shown small: a picture shrunk by the screen itself glitters.
    const small = this._game.textures.createCanvas(key + SMALL, W / 2, H / 2);
    if (!small) return;
    const sc = small.getContext();
    sc.imageSmoothingQuality = 'high';
    sc.drawImage(tex.getSourceImage() as HTMLCanvasElement, 0, 0, W / 2, H / 2);
    this._cut(small, P.cellPx / 2);
  }

  private _cut(tex: Phaser.Textures.CanvasTexture, s: number): void {
    tex.refresh();
    for (let i = 0; i < P.frames; i++)
      tex.add(`t${i}`, 0, (i % P.columns) * s, Math.floor(i / P.columns) * s, s, s);
  }

  destroy(): void {
    this._over = true;
    this._target?.dispose();
    this._target = null;
  }
}

/** A picture wearing its baked turn for one drawing, and what it goes back to. */
export class Worn {
  private readonly _was: {
    img: Img;
    key: string;
    frame: string | number;
    x: number;
    y: number;
    sx: number;
    sy: number;
  }[] = [];

  put(img: Img, key: string, turn: number): void {
    const { x, y, scaleX: sx, scaleY: sy, originX: ox, originY: oy } = img;
    const [w, h] = [img.width, img.height];
    this._was.push({ img, key: img.texture.key, frame: img.frame.name, x, y, sx, sy });
    const zoom = Math.abs(img.getWorldTransformMatrix().scaleY) * img.scene.cameras.main.zoom;
    const seen = Math.max(w, h) * P.room * zoom;
    const small = seen < P.cellPx * 0.6 && img.scene.textures.exists(key + SMALL);
    const cell = small ? P.cellPx / 2 : P.cellPx;
    const k = (Math.max(w, h) * P.room) / cell;
    img.setTexture(small ? key + SMALL : key, `t${turn}`).setScale(sx * k, sy * k);
    // Its middle stays where the picture's was.
    img.x = x + (0.5 - ox) * (w * sx - cell * sx * k);
    img.y = y + (0.5 - oy) * (h * sy - cell * sy * k);
  }

  off(): void {
    for (const w of this._was)
      if (w.img.active) w.img.setTexture(w.key, w.frame).setScale(w.sx, w.sy).setPosition(w.x, w.y);
    this._was.length = 0;
  }
}
