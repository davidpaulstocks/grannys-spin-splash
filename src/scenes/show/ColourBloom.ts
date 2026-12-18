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
import { view } from '../../utils/view';
import {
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
import { bakeBlots } from './blotArt';
import { BlotPool, redrawDryMask, removeBlotTextures } from './BlotPool';
import { addSketchTexture, type PictureSource } from './sketchTexture';

const DRY_KEY = 'show-dry-sketch';
/** The mask is drawn at this share of logical size: the sketch is soft and the blots softer. */
const MASK_SCALE = 1;
/** Above the backdrop (-100), under the light show's halos (-1) and the wall. */
const DEPTH = -99;
/** A joining musician's patch of colour swells by this much (x) and settles over this long, ms. */
const SURGE_GAIN = 0.8;
const SURGE_MS = 700;
/** A blot smaller than this is not drawn. */
const MIN_DRAWN_PX = 3;
/** The most blots at once: the band, plus a wave. */
const MAX_BLOTS = 80;
/** How long the finale takes to spread colour over the whole picture, ms. */
const REVEAL_MS = 1400;
const REDRAW_EVERY_FRAMES = LOW_POWER ? 3 : 2;
/** A wave on a phone uses fewer blots. */
const WAVE_BLOTS = LOW_POWER ? 14 : WAVE_MAX_BLOTS;

/** Who the bloom follows each frame: the musicians on stage. */
export type BloomSpinners = () => readonly Spinner[];

export class ColourBloom {
  private readonly _mask: Phaser.GameObjects.RenderTexture;
  private readonly _blots: BlotPool;
  private readonly _radii: number[] = [];
  private _frame = 0;
  private _dirty = true;
  private _waveStartedAt = -1;
  private _waveCentre = { x: 0, y: 0 };
  private _revealMs = -1;
  /** The colour that stays from completed acts: its radius now, eased like a blot. */
  private _ground = 0;
  /** 0 to 1: colour opened across the whole backdrop on top of what the band earns (a rain front). */
  openUp = 0;
  private _done = false;
  private _enabled = true;
  /** Seat to the scene time its surge began. */
  private readonly _surges = new Map<number, number>();

  private constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _spinners: BloomSpinners,
    width: number,
    height: number,
  ) {
    this._blots = new BlotPool(_scene, MAX_BLOTS);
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
    const source = scene.textures.get(key).getSourceImage() as PictureSource;
    const width = Math.round(view.width * MASK_SCALE);
    const height = Math.round(view.height * MASK_SCALE);
    // The same cover fit the backdrop is drawn with: all of the picture, cropped to the screen's shape.
    if (!addSketchTexture(scene, DRY_KEY, source, width, height, 'cover')) return null;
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

  /**
   * Opens `spinner`'s patch of colour at once, at the size its speed asks for, and draws the layer
   * now, so the very first frame already shows colour round it (the first show's warm seat).
   */
  preOpen(spinner: Spinner): void {
    const seat = this._spinners().indexOf(spinner);
    if (seat < 0) return;
    this._radii[seat] = blotTarget(spinner.playingSpeed / MAX_SPINNER_SPEED, 0, spinner.def.r);
    this._dirty = false;
    this._redraw(this._scene.time.now, 0);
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

  /** A musician has just joined the band: its patch of colour surges for a moment. */
  surge(seat: number, time: number): void {
    this._surges.set(seat, time);
    this._dirty = true;
  }

  /** The finale: colour spreads until the dry layer is gone. */
  reveal(): void {
    if (this._revealMs < 0) this._revealMs = 0;
    this._dirty = true;
  }

  /**
   * One frame: blots ease toward the radius each musician's charge and the band's mean charge ask for,
   * and the mask is redrawn on every second frame if anything moved. `time` is the scene's clock.
   */
  update(time: number, deltaMs: number, bandMean: number, actsDone = 0): void {
    if (this._done || !this._enabled) return;
    this._frame++;
    if (this._revealMs >= 0) this._revealMs += deltaMs;
    const progress = this._revealMs < 0 ? 0 : Math.min(1, this._revealMs / REVEAL_MS);
    this._followBand(deltaMs, bandMean);
    this._followGround(deltaMs, bandMean, actsDone);
    for (const [seat, began] of this._surges)
      if (time - began >= SURGE_MS) this._surges.delete(seat);
    const waving =
      (this._waveStartedAt >= 0 && time - this._waveStartedAt < WAVE_MS) || this._surges.size > 0;
    if (this._waveStartedAt >= 0 && time - this._waveStartedAt >= WAVE_MS) {
      this._waveStartedAt = -1;
      this._dirty = true;
    }
    if (this._frame % REDRAW_EVERY_FRAMES !== 0 || !(this._dirty || waving || progress > 0)) return;
    this._dirty = false;
    this._redraw(time, progress);
    if (progress >= 1) {
      this._done = true;
      this._mask.setVisible(false);
    }
  }

  /** Takes the dry layer, the blots and the baked pictures off the scene. */
  destroy(): void {
    this._mask.destroy();
    this._blots.destroy();
    const textures = this._scene.textures;
    if (textures.exists(DRY_KEY)) textures.remove(DRY_KEY);
    removeBlotTextures(this._scene);
  }

  /** Eases each seat's radius toward its target; marks the mask dirty if any moved. */
  private _followBand(deltaMs: number, bandMean: number): void {
    const band = this._spinners();
    for (let seat = 0; seat < Math.max(band.length, this._radii.length); seat++) {
      const spinner = band[seat];
      const target = spinner
        ? blotTarget(spinner.playingSpeed / MAX_SPINNER_SPEED, bandMean, spinner.def.r)
        : 0;
      const current = this._radii[seat] ?? 0;
      const next = easeRadius(current, target, deltaMs);
      if (next !== current) this._dirty = true;
      this._radii[seat] = next;
    }
  }

  /** Eases the colour that stays toward what the completed acts and the band's mean charge ask for. */
  private _followGround(deltaMs: number, bandMean: number, actsDone: number): void {
    const cover = Math.hypot(view.width, view.height) / 2;
    const next = easeRadius(
      this._ground,
      Math.max(groundTarget(actsDone, bandMean, cover), cover * this.openUp),
      deltaMs,
    );
    if (next !== this._ground) this._dirty = true;
    this._ground = next;
  }

  private _redraw(time: number, revealProgress: number): void {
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
      const began = this._surges.get(seat);
      const surge = began === undefined ? 1 : 1 + SURGE_GAIN * (1 - (time - began) / SURGE_MS) ** 2;
      const base = (this._radii[seat] ?? 0) * surge;
      const radius = revealProgress > 0 ? revealRadius(base, revealProgress, cover) : base;
      if (radius >= MIN_DRAWN_PX) specs.push({ x: spinner.x, y: spinner.y, radius });
    });
    if (this._waveStartedAt >= 0 && time - this._waveStartedAt < WAVE_MS) {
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
    const used = this._blots.place(specs, {
      originX: view.left,
      originY: view.top,
      maskScale: MASK_SCALE,
      time,
    });
    redrawDryMask(this._mask, DRY_KEY, used);
  }
}
