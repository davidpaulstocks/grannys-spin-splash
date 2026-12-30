/** The transparent canvas above Phaser's: its renderer, scene and lens. It never takes a press, follows the game canvas's box, and goes dark for good if its context is lost. */

import { DirectionalLight, PerspectiveCamera, Scene, SRGBColorSpace, WebGLRenderer } from 'three';

import { LOW_POWER } from '../config';
import { LAYER, LENS, TOON } from './r3d.data';
import { planNow, tiersOn } from './quality/tierNow';
import { deviceSays, sharpWanted } from './sharpness';
import { warmUp } from './warmUp';

export class R3dLayer {
  /** What it draws; a new one for each world (`renew`). */
  scene = new Scene();
  readonly camera = new PerspectiveCamera(LENS.fovDeg, 1, LENS.near, LENS.far);
  private readonly _canvas = document.createElement('canvas');
  private readonly _gl: WebGLRenderer;
  private readonly _watch: ResizeObserver | null;
  private _box = '';
  /** Full pixels and smoothed edges; a slow device gives the pixels up (`soften`). */
  private _sharp = planNow().sharp && sharpWanted(LOW_POWER, deviceSays());

  constructor(
    private readonly _under: HTMLCanvasElement,
    private _onLost: () => void,
  ) {
    const s = this._canvas.style;
    s.position = 'fixed';
    s.pointerEvents = 'none';
    s.zIndex = String(LAYER.zIndex);
    this._gl = new WebGLRenderer({ canvas: this._canvas, alpha: true, antialias: this._sharp });
    this._gl.outputColorSpace = SRGBColorSpace;
    this._gl.setClearColor(0, 0);
    this._canvas.addEventListener('webglcontextlost', () => this._onLost());
    this._light();
    this.shown = false;
    document.body.appendChild(this._canvas);
    this._watch =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => this.fit());
    this._watch?.observe(_under);
    this.fit();
  }

  private _light(): void {
    // Lambert light divides by pi, so a light of pi shows a colour as it is.
    const sun = new DirectionalLight(0xffffff, Math.PI);
    sun.position.set(TOON.light.x, TOON.light.y, TOON.light.z);
    sun.layers.enableAll();
    this.scene.add(sun);
  }

  /** The same canvas and shaders for another world, with nothing in it yet. */
  renew(onLost: () => void): void {
    this._onLost = onLost;
    this.scene = new Scene();
    this._light();
    this._canvas.style.opacity = '';
    this.fit();
  }

  /** Lays the canvas exactly over the game's; true when its box changed. */
  fit(): boolean {
    const r = this._under.getBoundingClientRect();
    const box = `${r.left},${r.top},${r.width},${r.height}`;
    if (box === this._box || r.width <= 0 || r.height <= 0) return false;
    this._box = box;
    this._canvas.style.left = `${r.left}px`;
    this._canvas.style.top = `${r.top}px`;
    const cap = tiersOn() ? planNow().ratio : this._sharp ? LAYER.pixelRatio : LAYER.pixelRatioLow;
    this._gl.setPixelRatio(Math.min(cap, window.devicePixelRatio || 1));
    this._gl.setSize(r.width, r.height);
    return true;
  }

  get sharp(): boolean {
    return this._sharp;
  }

  /** Fewer pixels from here on; false when it already draws the few. */
  soften(): boolean {
    if (!this._sharp) return false;
    this._sharp = false;
    this._box = '';
    this.fit();
    return true;
  }

  set shown(on: boolean) {
    this._canvas.style.display = on ? 'block' : 'none';
  }

  /** Settled when everything in the scene is ready to draw without a wait. */
  warm(): Promise<void> {
    return warmUp(this._gl, this.scene, this.camera, () => this._canvas.isConnected);
  }

  /** Draws, and says what it took. */
  render(): { calls: number; triangles: number } {
    this._gl.render(this.scene, this.camera);
    const { calls, triangles } = this._gl.info.render;
    return { calls, triangles };
  }

  /** The renderer's own canvas (read by the dev checks). */
  get canvas(): HTMLCanvasElement {
    return this._canvas;
  }

  destroy(): void {
    this._watch?.disconnect();
    this._gl.dispose();
    this._canvas.remove();
  }
}
