/**
 * three.js and Phaser on one WebGL context. Each keeps its own idea of what the chip is set to, so every time the
 * brush changes hands both are told to forget it (`_borrow`). The stage is drawn at the start of the game's frame,
 * straight after Phaser clears the canvas, and the launcher at its end, so nothing leaves the canvas in between.
 * The 3D's other users (portraits, warm-up) get `gl`: the same renderer, but every call that touches the chip is
 * wrapped, and a drawing meant for the screen outside a frame goes to a scrap instead.
 */

import Phaser from 'phaser';
import { SRGBColorSpace, WebGLRenderer, WebGLRenderTarget, type Camera, type Scene } from 'three';

import { oneCanvas } from './oneCanvas';

/** Something drawn in every frame of the game. */
export interface Part {
  readonly scene: Scene;
  readonly camera: Camera;
  /** Told, after the frame, that it could not be drawn and has been taken down. */
  readonly failed?: () => void;
}
export interface Took {
  calls: number;
  triangles: number;
}

/** Calls that reach the chip. `setRenderTarget` is kept aside and set only while the brush is ours. */
const TOUCHES = new Set<PropertyKey>([
  'render',
  'clear',
  'clearColor',
  'clearDepth',
  'compile',
  'compileAsync',
  'initTexture',
  'initRenderTarget',
  'readRenderTargetPixels',
  'readRenderTargetPixelsAsync',
]);

export class SharedGl {
  /** The renderer as everyone else sees it. */
  readonly gl: WebGLRenderer;
  /** The stage, under the 2D game; the launcher, over it. */
  under: Part | null = null;
  over: Part | null = null;
  readonly tookUnder: Took = { calls: 0, triangles: 0 };
  readonly tookOver: Took = { calls: 0, triangles: 0 };
  private readonly _real: WebGLRenderer;
  private readonly _phaser: Phaser.Renderer.WebGL.WebGLRenderer;
  private readonly _scrap: WebGLRenderTarget;
  private _target: WebGLRenderTarget | null = null;
  private _held = 0;
  private _size = '';

  constructor(
    private readonly _ctx: WebGL2RenderingContext,
    game: Phaser.Game,
  ) {
    this._phaser = game.renderer as Phaser.Renderer.WebGL.WebGLRenderer;
    this._take();
    this._real = new WebGLRenderer({ canvas: game.canvas, context: _ctx, antialias: false });
    this._real.setClearColor(0xbfe6f5, 1);
    this._scrap = scrap();
    this._give();
    this.gl = this._shared();
    const e = Phaser.Renderer.Events;
    this._phaser.on(e.PRE_RENDER, () => this._draw(this.under, this.tookUnder));
    this._phaser.on(e.POST_RENDER, () => this._draw(this.over, this.tookOver));
  }

  get width(): number {
    return this._ctx.drawingBufferWidth;
  }
  get height(): number {
    return this._ctx.drawingBufferHeight;
  }

  /** Runs `use` with the brush in three.js's hand, and gives it back. */
  borrow<T>(use: (real: WebGLRenderer) => T): T {
    if (this._held === 0) {
      this._take();
      this._real.resetState();
      this._fit();
    }
    this._held++;
    try {
      return use(this._real);
    } finally {
      if (--this._held === 0) {
        this._real.resetState();
        this._give();
      }
    }
  }

  private _draw(part: Part | null, took: Took): void {
    if (!part || this._ctx.isContextLost()) return;
    try {
      this.borrow((real) => {
        real.autoClear = false;
        real.clearDepth();
        real.render(part.scene, part.camera);
        real.autoClear = true;
        took.calls = real.info.render.calls;
        took.triangles = real.info.render.triangles;
      });
    } catch (err) {
      // The game's own picture must not go with it: whoever put this up takes it down.
      console.error('[lean3d]', err);
      if (this.under === part) this.under = null;
      if (this.over === part) this.over = null;
      setTimeout(() => part.failed?.(), 0);
    }
  }

  /** The canvas may have been given another size since. */
  private _fit(): void {
    const size = `${this.width},${this.height}`;
    if (size === this._size) return;
    this._size = size;
    this._real.setViewport(0, 0, this.width, this.height);
  }

  private _take(): void {
    this._phaser.pipelines.clear();
    const c = this._ctx;
    c.bindVertexArray(null);
    c.pixelStorei(c.UNPACK_FLIP_Y_WEBGL, false);
    c.pixelStorei(c.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  }

  /** Phaser's own way back wipes the depth as well; between two frames that would start a needless pass on a tile-based chip. */
  private _give(): void {
    const { _ctx: c, _phaser: p } = this;
    c.bindVertexArray(null);
    const own = c as { clear?: WebGL2RenderingContext['clear'] };
    own.clear = () => undefined;
    try {
      p.pipelines.rebind();
    } finally {
      delete own.clear;
    }
    c.enable(c.SCISSOR_TEST);
    c.scissor(0, c.drawingBufferHeight - p.height, p.width, p.height);
  }

  private _shared(): WebGLRenderer {
    const target = {
      set: (t: WebGLRenderTarget | null) => void (this._target = t),
      get: () => this._target,
      // The one canvas is the game's: the 3D has its density, not a choice of it.
      ratio: () => this.width / Math.max(1, this._phaser.canvas.clientWidth),
      none: () => undefined,
    };
    const own: Partial<Record<PropertyKey, unknown>> = {
      setRenderTarget: target.set,
      getRenderTarget: target.get,
      getPixelRatio: target.ratio,
      setPixelRatio: target.none,
      setSize: target.none,
      dispose: target.none,
    };
    return new Proxy(this._real, {
      get: (real, key) => {
        if (key in own) return own[key];
        const v: unknown = Reflect.get(real, key, real);
        if (typeof v !== 'function' || !TOUCHES.has(key)) return v;
        return (...a: unknown[]) =>
          this.borrow(() => {
            real.setRenderTarget(this._target ?? this._scrap);
            return (v as (...b: unknown[]) => unknown).apply(real, a);
          });
      },
      set: (real, key, v) => Reflect.set(real, key, v, real),
    });
  }
}

/** Where a warm-up's drawing goes: too small to cost, and to three.js as good as the screen, so the shaders it makes are the screen's. */
function scrap(): WebGLRenderTarget {
  const t = new WebGLRenderTarget(8, 8);
  t.texture.colorSpace = SRGBColorSpace;
  return Object.assign(t, { isXRRenderTarget: true });
}

let shared: SharedGl | null = null;

/** The share of the game's canvas on a lean device, made once; null where the 3D has canvases of its own. */
export function sharedGl(): SharedGl | null {
  const one = oneCanvas();
  if (!one) return null;
  return (shared ??= new SharedGl(one.gl, one.game));
}
