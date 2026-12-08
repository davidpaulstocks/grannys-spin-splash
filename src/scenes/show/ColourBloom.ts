/**
 * Colour returning (docs/DRY_SPELL_PLAN.md section 2). The Dry Spell has faded the place to a
 * pencil sketch; wherever a musician is playing, colour bleeds back in a soft, irregular blot
 * that spreads and shrinks like wet paint.
 *
 * How it is made, and why this way: the painted backdrop is drawn as usual underneath. At scene
 * start it is copied once into a "dry" canvas texture (greyscale, lightened, tinted toward paper:
 * `sketch.ts`). A low-resolution RenderTexture sits over the backdrop; every second frame (third
 * on a phone) it is cleared, the dry picture is stamped into it and the blots are ERASED from it,
 * so colour shows through where paint has spread. That is cheaper than a BitmapMask, which would
 * add a second framebuffer pass and a shader to every frame the layer is on screen: here the
 * layer is one quad, and the refresh is one stamp and one batched erase, skipped when nothing
 * has moved. The blots are four baked textures with noise-perturbed outlines (never per-frame
 * Graphics). A splash wave sends a ring of blots across the picture; the finale spreads every
 * blot until the dry layer is gone.
 */

import Phaser from 'phaser';

import { LOW_POWER } from '../../config';
import type { Spinner } from '../../entities/spinner/Spinner';
import { MAX_SPINNER_SPEED } from '../../entities/spinner/spinner.data';
import { loadedBackgroundKey } from '../../entities/world/worldBackgrounds';
import { BAKED_SCALE } from '../../utils/bake';
import { view } from '../../utils/view';
import {
  blotScale,
  blotTarget,
  groundTarget,
  easeRadius,
  farthestCorner,
  revealRadius,
  waveBlots,
  type BlotSpec,
  WAVE_MAX_BLOTS,
} from './bloomRules';
import { WAVE_MS } from './showRules';
import { BLOT_BODY_PX, BLOT_KEY_PREFIX, BLOT_VARIANTS, bakeBlots, SEED_STEP } from './blotArt';
import { toSketch } from './sketch';

const DRY_KEY = 'show-dry-sketch';
/** The mask is drawn at this share of logical size: the sketch is soft and the blots softer. */
const MASK_SCALE = 1;
/** Above the backdrop (-100), under the light show's halos (-1) and the wall. */
const DEPTH = -99;
/** A blot smaller than this is not drawn. */
const MIN_DRAWN_PX = 3;
/** The most blots at once: the band, plus a wave. */
const MAX_BLOTS = 80;
/** How long the finale takes to spread colour over the whole picture, ms. */
const REVEAL_MS = 1400;
/** Blots turn slowly, so their outlines never freeze. */
const TURN_RATE = 0.00018;
const REDRAW_EVERY_FRAMES = LOW_POWER ? 3 : 2;
/** A wave on a phone uses fewer blots. */
const WAVE_BLOTS = LOW_POWER ? 14 : WAVE_MAX_BLOTS;

/** Who the bloom follows each frame: the musicians on stage. */
export type BloomSpinners = () => readonly Spinner[];

export class ColourBloom {
  private readonly _mask: Phaser.GameObjects.RenderTexture;
  private readonly _blots: Phaser.GameObjects.Image[] = [];
  private readonly _radii: number[] = [];
  private _frame = 0;
  private _dirty = true;
  private _waveStartedAt = -1;
  private _waveCentre = { x: 0, y: 0 };
  private _revealMs = -1;
  /** The colour that stays from completed acts: its radius now, eased like a blot. */
  private _ground = 0;
  private _done = false;
  private _enabled = true;

  private constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _spinners: BloomSpinners,
    width: number,
    height: number,
  ) {
    this._mask = _scene.add
      .renderTexture(view.left, view.top, width, height)
      .setOrigin(0, 0)
      .setScale(1 / MASK_SCALE)
      .setDepth(DEPTH);
  }

  /**
   * Makes the dry layer for the world's loaded painting (the one that fits the screen's shape).
   * Null when the world has no painting loaded: the place then simply stays in colour.
   */
  static create(scene: Phaser.Scene, worldId: string, spinners: BloomSpinners): ColourBloom | null {
    const key = loadedBackgroundKey(scene, worldId);
    if (!key || typeof document === 'undefined') return null;
    const source = scene.textures.get(key).getSourceImage() as CanvasImageSource & {
      width: number;
      height: number;
    };
    const width = Math.round(view.width * MASK_SCALE);
    const height = Math.round(view.height * MASK_SCALE);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx || !source.width || !source.height) return null;
    // The same cover fit the backdrop is drawn with: all of the picture, cropped to the screen's shape.
    const cover = Math.max(width / source.width, height / source.height);
    const drawnW = source.width * cover;
    const drawnH = source.height * cover;
    ctx.drawImage(source, (width - drawnW) / 2, (height - drawnH) / 2, drawnW, drawnH);
    const pixels = ctx.getImageData(0, 0, width, height);
    toSketch(pixels.data);
    ctx.putImageData(pixels, 0, 0);
    if (scene.textures.exists(DRY_KEY)) scene.textures.remove(DRY_KEY);
    scene.textures.addCanvas(DRY_KEY, canvas);
    bakeBlots(scene);
    return new ColourBloom(scene, spinners, width, height);
  }

  /** Turns the dry layer off and on (the dev tools use it to measure what it costs). */
  setEnabled(enabled: boolean): void {
    this._enabled = enabled;
    this._mask.setVisible(enabled && !this._done);
    this._dirty = true;
  }

  /** True once the finale has uncovered the whole picture. */
  get revealed(): boolean {
    return this._done;
  }

  /** A splash wave: a ring of colour crosses the picture from its middle. */
  wave(time: number): void {
    const band = this._spinners();
    const n = Math.max(1, band.length);
    this._waveCentre = {
      x: band.reduce((sum, s) => sum + s.x, 0) / n,
      y: band.reduce((sum, s) => sum + s.y, 0) / n,
    };
    this._waveStartedAt = time;
    this._dirty = true;
  }

  /** The finale: colour spreads until the dry layer is gone. */
  reveal(): void {
    if (this._revealMs < 0) this._revealMs = 0;
    this._dirty = true;
  }

  /**
   * One frame: blots ease toward the radius each musician's charge and the show's wetness ask for,
   * and the mask is redrawn on every second frame if anything moved. `time` is the scene's clock.
   */
  update(time: number, deltaMs: number, wetness: number, actsDone = 0): void {
    if (this._done || !this._enabled) return;
    this._frame++;
    if (this._revealMs >= 0) this._revealMs += deltaMs;
    const progress = this._revealMs < 0 ? 0 : Math.min(1, this._revealMs / REVEAL_MS);
    this._followBand(deltaMs, wetness);
    this._followGround(deltaMs, wetness, actsDone);
    const waving = this._waveStartedAt >= 0 && time - this._waveStartedAt < WAVE_MS;
    if (this._waveStartedAt >= 0 && !waving) {
      this._waveStartedAt = -1;
      this._dirty = true;
    }
    if (this._frame % REDRAW_EVERY_FRAMES !== 0 || !(this._dirty || waving || progress > 0)) return;
    this._dirty = false;
    this._redraw(time, progress, waving);
    if (progress >= 1) {
      this._done = true;
      this._mask.setVisible(false);
    }
  }

  /** Takes the dry layer, the blots and the baked pictures off the scene. */
  destroy(): void {
    this._mask.destroy();
    for (const blot of this._blots) blot.destroy();
    this._blots.length = 0;
    const textures = this._scene.textures;
    if (textures.exists(DRY_KEY)) textures.remove(DRY_KEY);
    for (let v = 0; v < BLOT_VARIANTS; v++) {
      const key = `${BLOT_KEY_PREFIX}${v}`;
      if (textures.exists(key)) textures.remove(key);
    }
  }

  /** Eases each seat's radius toward its target; marks the mask dirty if any moved. */
  private _followBand(deltaMs: number, wetness: number): void {
    const band = this._spinners();
    for (let seat = 0; seat < Math.max(band.length, this._radii.length); seat++) {
      const spinner = band[seat];
      const target = spinner
        ? blotTarget(spinner.playingSpeed / MAX_SPINNER_SPEED, wetness, spinner.def.r)
        : 0;
      const current = this._radii[seat] ?? 0;
      const next = easeRadius(current, target, deltaMs);
      if (next !== current) this._dirty = true;
      this._radii[seat] = next;
    }
  }

  /** Eases the colour that stays toward what the completed acts and the wetness ask for. */
  private _followGround(deltaMs: number, wetness: number, actsDone: number): void {
    const cover = Math.hypot(view.width, view.height) / 2;
    const next = easeRadius(this._ground, groundTarget(actsDone, wetness, cover), deltaMs);
    if (next !== this._ground) this._dirty = true;
    this._ground = next;
  }

  private _redraw(time: number, revealProgress: number, waving: boolean): void {
    const band = this._spinners();
    const cover = Math.hypot(view.width, view.height);
    const specs: BlotSpec[] = [];
    if (this._ground >= MIN_DRAWN_PX && band.length > 0) {
      // Centred on the stage (the middle of the band), where the colour first came back.
      const cx = band.reduce((sum, s) => sum + s.x, 0) / band.length;
      const cy = band.reduce((sum, s) => sum + s.y, 0) / band.length;
      specs.push({ x: cx, y: cy, radius: this._ground });
    }
    band.forEach((spinner, seat) => {
      const base = this._radii[seat] ?? 0;
      const radius = revealProgress > 0 ? revealRadius(base, revealProgress, cover) : base;
      if (radius >= MIN_DRAWN_PX) specs.push({ x: spinner.x, y: spinner.y, radius });
    });
    if (waving) {
      const reach = farthestCorner(
        this._waveCentre.x,
        this._waveCentre.y,
        view.left,
        view.top,
        view.width,
        view.height,
      );
      const progress = (time - this._waveStartedAt) / WAVE_MS;
      specs.push(...waveBlots(progress, this._waveCentre.x, this._waveCentre.y, reach, WAVE_BLOTS));
    }
    const used = this._place(specs, time);
    this._mask.clear();
    this._mask.drawFrame(DRY_KEY, undefined, 0, 0);
    if (used.length > 0) this._mask.erase(used);
  }

  /** Sets up one pooled blot picture for each spec and returns the ones in use. */
  private _place(specs: readonly BlotSpec[], time: number): Phaser.GameObjects.Image[] {
    const used: Phaser.GameObjects.Image[] = [];
    const count = Math.min(specs.length, MAX_BLOTS);
    for (let i = 0; i < count; i++) {
      const spec = specs[i] as BlotSpec;
      let image = this._blots[i];
      if (!image) {
        image = this._scene.make
          .image({ key: `${BLOT_KEY_PREFIX}${i % BLOT_VARIANTS}` }, false)
          .setOrigin(0.5);
        this._blots[i] = image;
      }
      const turn = (i % 2 === 0 ? 1 : -1) * time * TURN_RATE;
      image
        .setPosition((spec.x - view.left) * MASK_SCALE, (spec.y - view.top) * MASK_SCALE)
        .setScale(blotScale(spec.radius, BLOT_BODY_PX, MASK_SCALE, BAKED_SCALE))
        .setRotation(i * SEED_STEP + turn);
      used.push(image);
    }
    return used;
  }
}
