/**
 * The loading screen inside the game: the painted loading picture full-bleed (the one index.html
 * shows while the page loads), a rounded bar low on the screen and Granny riding the bar's end.
 * Reusable by any scene that waits for pictures (the map and show openings in `mapLoading.ts`, the
 * art gate in `utils/artGate.ts`, the Concert's tour bus). The bar creeps on its own so it never
 * looks stuck, and real progress (0 to 1) only ever pushes it further.
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../assets/keys';
import { COLOUR } from '../utils/colour';
import { coverFit } from '../utils/coverFit';
import { view } from '../utils/view';

const BAR_WIDTH = 480;
const BAR_HEIGHT = 20;
/** The key the loading painting is stored under (made once, kept for every later wait). */
const PICTURE_KEY = 'loading_art';
/** The painting is part of the first download, so by now it is in the browser's cache. */
const PICTURE_PATH = { wide: 'loading/loading_wide.webp', tall: 'loading/loading_tall.webp' };
/** How far the bar stands above the bottom of the screen when the painting is behind it. */
const BAR_BOTTOM_GAP = 96;
/** The bar and Granny stand this far in front of the painting. */
const BAR_DEPTH_OFFSET = 20;
/** Granny riding the bar's end: her height. */
const RIDER_HEIGHT = 120;
/** The share the bar creeps toward on its own, and how long that takes, ms. */
const CREEP = { to: 0.9, ms: 4000 } as const;
/** How often the bar is redrawn, ms. */
const DRAW_MS = 33;
/** Light stripes slide along the fill: their pitch, width and speed (ms per px). */
const STRIPE = { pitch: 36, width: 14, msPerPx: 20 } as const;
/** Granny's bob on the bar: the ms divisor of the wave and its height, px. */
const BOB = { ms: 160, px: 8 } as const;

/** One loading screen on a scene; `destroy()` takes it all away. */
export class LoadingScreen {
  private readonly _scene: Phaser.Scene;
  private readonly _depth: number;
  private readonly _track: Phaser.GameObjects.Graphics;
  private readonly _fill: Phaser.GameObjects.Graphics;
  private readonly _rider: Phaser.GameObjects.Image | null;
  private readonly _tick: Phaser.Time.TimerEvent;
  private readonly _born: number;
  private _painting: Phaser.GameObjects.Image | undefined;
  private _real = 0;
  private _shown = 0;
  private _gone = false;
  private readonly _fixed: boolean;

  /** Builds the screen at `depth` (the painting; the bar stands in front of it). `fixed` pins it to the camera, for a screen laid over a scene that is leaving. */
  constructor(scene: Phaser.Scene, depth: number, fixed = false) {
    this._scene = scene;
    this._depth = depth;
    this._born = scene.time.now;
    this._fixed = fixed;
    const barDepth = depth + BAR_DEPTH_OFFSET;
    this._track = scene.add.graphics().setDepth(barDepth);
    this._fill = scene.add.graphics().setDepth(barDepth);
    const pose = SPRITE_KEYS.grannyPose('classic', 'front');
    this._rider = scene.textures.exists(pose)
      ? scene.add
          .image(0, 0, pose)
          .setOrigin(0.5, 1)
          .setDepth(barDepth + 1)
      : null;
    if (this._rider) this._rider.setScale(RIDER_HEIGHT / this._rider.height);
    this._draw();
    this._addPainting();
    this._tick = scene.time.addEvent({ delay: DRAW_MS, loop: true, callback: () => this._draw() });
  }

  /** Real progress, 0 to 1 (the bar never goes back). */
  setProgress(fraction: number): void {
    this._real = Math.max(this._real, Phaser.Math.Clamp(fraction, 0, 1));
  }

  /** Removes everything. */
  destroy(): void {
    if (this._gone) return;
    this._gone = true;
    this._tick.remove();
    this._track.destroy();
    this._fill.destroy();
    this._rider?.destroy();
    this._painting?.destroy();
  }

  /** The screen this covers: the design view, or (laid over a scene that is leaving) whatever its camera shows now, which may be zoomed or scrolled. */
  private _rect(): { x: number; y: number; width: number; height: number } {
    if (!this._fixed) return { x: view.left, y: view.top, width: view.width, height: view.height };
    const w = this._scene.cameras.main.worldView;
    return { x: w.x, y: w.y, width: w.width, height: w.height };
  }

  /** Puts the painting full-bleed behind the bar (cover fit) once it can be had; the bar then moves down to stand on it. */
  private _addPainting(): void {
    const scene = this._scene;
    const tall = view.portrait;
    const key = `${PICTURE_KEY}_${tall ? 'tall' : 'wide'}`;
    const place = (): void => {
      if (this._gone) return;
      const source = scene.textures.get(key).getSourceImage();
      const fit = coverFit(source.width, source.height, this._rect());
      const picture = scene.add
        .image(fit.x, fit.y, key)
        .setOrigin(0, 0)
        .setDisplaySize(fit.width, fit.height)
        .setDepth(this._depth);
      this._painting = picture;
      this._draw();
    };
    if (scene.textures.exists(key)) {
      place();
      return;
    }
    const img = new Image();
    img.onload = (): void => {
      if (this._gone || !scene.sys.isActive()) return;
      if (!scene.textures.exists(key)) scene.textures.addImage(key, img);
      place();
    };
    img.src = tall ? PICTURE_PATH.tall : PICTURE_PATH.wide;
  }

  /** Draws the bar and moves Granny to its end. */
  private _draw(): void {
    if (this._gone) return;
    const now = this._scene.time.now;
    const r = this._rect();
    const x = r.x + r.width / 2 - BAR_WIDTH / 2;
    const y = this._painting
      ? r.y + r.height - BAR_BOTTOM_GAP - BAR_HEIGHT
      : r.y + r.height / 2 - BAR_HEIGHT / 2;
    if (this._painting) {
      const fit = coverFit(this._painting.width, this._painting.height, r);
      this._painting.setPosition(fit.x, fit.y).setDisplaySize(fit.width, fit.height);
    }
    const creep = CREEP.to * (1 - Math.exp(-(now - this._born) / (CREEP.ms / 2)));
    this._shown = Math.max(this._shown, this._real, creep);
    const track = this._track;
    track.clear();
    track.fillStyle(COLOUR.cloud, 1);
    track.fillRoundedRect(x, y, BAR_WIDTH, BAR_HEIGHT, BAR_HEIGHT / 2);
    track.lineStyle(3, COLOUR.ink, 1);
    track.strokeRoundedRect(x, y, BAR_WIDTH, BAR_HEIGHT, BAR_HEIGHT / 2);
    const fill = this._fill;
    fill.clear();
    const w = Math.max(BAR_HEIGHT, BAR_WIDTH * this._shown);
    fill.fillStyle(COLOUR.waterBlue, 1);
    fill.fillRoundedRect(x, y, w, BAR_HEIGHT, BAR_HEIGHT / 2);
    fill.fillStyle(0xffffff, 0.35);
    const phase = (now / STRIPE.msPerPx) % STRIPE.pitch;
    for (let sx = x + phase - STRIPE.pitch; sx < x + w - 10; sx += STRIPE.pitch) {
      const left = Math.max(sx, x + 6);
      const right = Math.min(sx + STRIPE.width, x + w - 6);
      if (right > left) fill.fillRect(left, y + 4, right - left, BAR_HEIGHT - 8);
    }
    this._rider?.setPosition(x + w, y + 4 - Math.abs(Math.sin(now / BOB.ms)) * BOB.px);
  }
}
