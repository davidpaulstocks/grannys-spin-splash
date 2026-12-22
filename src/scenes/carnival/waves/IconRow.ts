/**
 * The row of a wave's creature pictures that carries it across the screen: slid in as dark
 * silhouettes while the last wave ends (the tease), shown in colour under the wave's number as it
 * begins (the intro), then faded out. Pictures only, no words.
 */

import type Phaser from 'phaser';

import { COLOUR } from '../../../utils/colour';
import { ART } from '../carnivalArt';
import { WAVE_BEATS, type WaveTheme } from './waveThemes.data';
import type { WaveLayout } from './waveLayout';
import { rowDef } from './waveRules';
import { setPicture } from './wavePicture';

const DEPTH = 66;
const SLIDE_MS = 420;
const STAGGER_MS = 70;
const REVEAL_POP = 1.25;
const FADE_MS = 260;
const SILHOUETTE_ALPHA = 0.85;
/** The dark card behind the coloured pictures: it makes the row a sign, not a line of things to shoot. */
const PLATE_ALPHA = 0.5;
const PLATE_PAD_PX = 12;

export class IconRow {
  private _imgs: Phaser.GameObjects.Image[] = [];
  private _theme: WaveTheme | null = null;
  private _plate: Phaser.GameObjects.Image | null = null;

  constructor(private readonly _scene: Phaser.Scene) {}

  /** Whether a row is up. */
  get up(): boolean {
    return this._imgs.length > 0;
  }

  /** Slides `theme`'s row in as silhouettes (`dark`) or as coloured pictures, from the right. */
  slideIn(theme: WaveTheme, lay: WaveLayout, centreX: number, edge: number, dark: boolean): void {
    this.clear();
    this._theme = theme;
    const step = lay.iconSize + lay.iconGap;
    const first = centreX - ((lay.iconCount - 1) * step) / 2;
    this._plate = this._scene.add
      .image(centreX, lay.rowY, ART.dim)
      .setDepth(DEPTH - 1)
      .setTint(COLOUR.ink)
      .setAlpha(dark ? 0 : PLATE_ALPHA)
      .setDisplaySize(lay.iconCount * step + PLATE_PAD_PX, lay.iconSize + PLATE_PAD_PX * 2);
    for (let i = 0; i < lay.iconCount; i++) {
      const img = this._scene.add.image(edge + 120, lay.rowY, ART.droplet).setDepth(DEPTH);
      setPicture(this._scene, img, rowDef(theme, i, lay.iconCount), lay.iconSize);
      if (dark) img.setTintFill(COLOUR.ink).setAlpha(SILHOUETTE_ALPHA);
      this._imgs.push(img);
      this._scene.tweens.add({
        targets: img,
        x: first + i * step,
        duration: SLIDE_MS,
        delay: i * STAGGER_MS,
        ease: 'Quad.easeOut',
      });
    }
  }

  /** The silhouettes turn to colour with a pop. */
  reveal(): void {
    this._plate?.setAlpha(PLATE_ALPHA);
    for (const img of this._imgs) {
      img.clearTint().setAlpha(1);
      const s = img.scale;
      this._scene.tweens.add({
        targets: img,
        scale: s * REVEAL_POP,
        duration: 140,
        yoyo: true,
        ease: 'Quad.easeOut',
      });
    }
  }

  /** The row fades away and is gone. */
  fadeOut(): void {
    const imgs = this._plate ? [...this._imgs, this._plate] : this._imgs;
    this._imgs = [];
    this._plate = null;
    for (const img of imgs)
      this._scene.tweens.add({
        targets: img,
        alpha: 0,
        duration: FADE_MS,
        onComplete: () => img.destroy(),
      });
  }

  /** The theme the row is for. */
  get theme(): WaveTheme | null {
    return this._theme;
  }

  /** Takes the row down at once. */
  clear(): void {
    for (const img of this._imgs) img.destroy();
    this._plate?.destroy();
    this._plate = null;
    this._imgs = [];
  }

  /** How long the whole slide-in takes, ms (so a caller can wait for it). */
  static slideMs(count: number): number {
    return SLIDE_MS + count * STAGGER_MS;
  }
}

/** The intro's length, ms: how long its pictures stay before they fade. */
export const INTRO_SHOW_MS = WAVE_BEATS.introHoldMs;
