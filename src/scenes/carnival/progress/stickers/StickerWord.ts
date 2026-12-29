/**
 * A sticker's shout in the bold style: chunky cream letters with a navy outline, lifted off a solid
 * navy extrusion (two copies stepped down and to the left), on a die-cut word plate (`bakePlate`).
 * The letters are the big display type's baked glyphs (`ui/GlyphRow.ts`), drawn once a session; every
 * word and plate a toast can show is made in the frames after the stage is built, so a new sticker only swaps
 * pictures. Sizes are in sticker units (a sticker is `STICKER_R * 2` units tall).
 */

import type Phaser from 'phaser';

import { bakeGlyph, glyphAdvance } from '../../../../ui/GlyphRow';
import { layGlyphs } from '../../../../ui/glyphRowRules';
import { BAKED_SCALE } from '../../../../utils/bake';
import { COLOUR_HEX } from '../../../../utils/colour';
import { textStyle } from '../../../../utils/typography';
import { runWarm } from '../../warm/warmRun';
import { bakePlate, plateColour, STICKER_R } from './stickerArt';
import { STICKER, type StickerArt } from './stickers.data';
import { isPainted } from './paintedStickers.data';
import { TOASTS } from './toastPool.data';

const TIER = 'displayXL';
const CREAM = '#FFF4D6';
const INK = COLOUR_HEX.ink;
const STROKE = textStyle(TIER, CREAM, INK).strokeThickness ?? 0;
/** The extrusion's reach, a share of the word's height (down, and left at 0.7 of it). */
const EXTRUDE = 0.085;

interface Row {
  readonly box: Phaser.GameObjects.Container;
  readonly imgs: Phaser.GameObjects.Image[];
}

/** The word's height in sticker units. */
export function wordUnits(big: boolean): number {
  return STICKER_R * 2 * (big ? STICKER.bigWordShare : STICKER.wordShare);
}

export class StickerWord {
  private readonly _plate: Phaser.GameObjects.Image;
  private readonly _rows: Row[];
  private _h0 = 1;
  private _wUnits = 0;
  private _big = false;
  private _on = false;
  private readonly _plates = new Map<string, { key: string; w: number }>();
  private _plateW = 1;

  constructor(
    private readonly _scene: Phaser.Scene,
    depth: number,
  ) {
    this._plate = _scene.add.image(0, 0, '__WHITE').setDepth(depth).setVisible(false);
    this._rows = [0, 1, 2].map((i) => {
      const box = _scene.add
        .container(0, 0)
        .setDepth(depth + 1 + i)
        .setVisible(false);
      return { box, imgs: [] };
    });
    // Every word and plate any toast can wear, made ahead a few a frame (one wanted sooner is made then).
    const jobs = Object.values(TOASTS)
      .flat()
      .flatMap(({ word, art, id }) => {
        if (!word || isPainted(art)) return [];
        return [{ name: `sticker ${word}`, run: () => this._platesFor(word, art, id.length) }];
      });
    runWarm(_scene, jobs, 0);
  }

  private _lay(word: string, fill: string): { keys: string[]; xs: number[]; w: number; h: number } {
    const keys: string[] = [];
    const adv: number[] = [];
    let h = 0;
    for (const ch of word) {
      const key = bakeGlyph(this._scene, TIER, fill, INK, ch);
      keys.push(key);
      adv.push(glyphAdvance(key));
      h = Math.max(h, this._scene.textures.getFrame(key)?.realHeight ?? 0);
    }
    const lay = layGlyphs(adv, STROKE, 'centre');
    return { keys, xs: lay.xs, w: lay.width, h: h * BAKED_SCALE };
  }

  private _platesFor(word: string, art: StickerArt, seed: number): { key: string; w: number } {
    const id = `${word}|${art}|${seed}`;
    const have = this._plates.get(id);
    if (have) return have;
    const big = art === 'word';
    const lay = this._lay(word, CREAM);
    this._lay(word, INK);
    const u = wordUnits(big);
    const w = (lay.w * u) / Math.max(1, lay.h) + (big ? 46 : 36);
    const key = bakePlate(this._scene, w, u * (big ? 1.32 : 1.16), plateColour(art, seed), big);
    const plate = { key, w: w + 30 };
    this._plates.set(id, plate);
    return plate;
  }

  /** Shows `word` (null: none) for a sticker with picture `art`; `seed` picks a typographic plate's colour. */
  set(word: string | null, art: StickerArt, seed: number): void {
    this._on = word !== null;
    if (!word) return this.hide();
    this._big = art === 'word';
    const plate = this._platesFor(word, art, seed);
    this._plate.setTexture(plate.key);
    this._plateW = plate.w;
    this._rows.forEach((row, i) => {
      const lay = this._lay(word, i < 2 ? INK : CREAM);
      while (row.imgs.length < lay.keys.length) {
        const img = this._scene.make
          .image({ x: 0, y: 0, key: lay.keys[0] }, false)
          .setOrigin(0, 0.5)
          .setScale(BAKED_SCALE);
        row.box.add(img);
        row.imgs.push(img);
      }
      row.imgs.forEach((img, k) => {
        const key = lay.keys[k];
        img.setVisible(key !== undefined);
        if (key !== undefined) img.setTexture(key).setPosition(lay.xs[k] ?? 0, 0);
      });
      this._h0 = Math.max(1, lay.h);
      this._wUnits = (lay.w * wordUnits(this._big)) / this._h0;
    });
  }

  /** The word's width, sticker units. */
  get widthUnits(): number {
    return this._wUnits;
  }

  /** The unit to lay the word at so its plate (border and slab included) is at most `maxPx` wide, and its half width then, px. */
  fit(unit: number, maxPx: number): { unit: number; half: number } {
    const u = Math.min(unit, maxPx / this._plateW);
    return { unit: u, half: (this._plateW * u) / 2 };
  }

  /**
   * Lays the word out with its middle at (x, y), `unit` logical px per sticker unit, turned `rot`,
   * at `alpha`.
   */
  lay(x: number, y: number, unit: number, rot: number, alpha: number): void {
    if (!this._on || alpha <= 0.01) return this.hide();
    const hPx = wordUnits(this._big) * unit;
    const s = hPx / this._h0;
    this._plate
      .setVisible(true)
      .setPosition(x, y)
      .setScale(BAKED_SCALE * unit)
      .setRotation(rot)
      .setAlpha(alpha);
    const c = Math.cos(rot);
    const sn = Math.sin(rot);
    this._rows.forEach((row, i) => {
      const k = i === 2 ? 0 : (2 - i) * 0.5;
      const dx = -0.7 * EXTRUDE * hPx * k;
      const dy = EXTRUDE * hPx * k;
      row.box
        .setVisible(true)
        .setPosition(x + dx * c - dy * sn, y - hPx * 0.02 + dx * sn + dy * c)
        .setScale(s)
        .setRotation(rot)
        .setAlpha(alpha);
    });
  }

  hide(): void {
    this._plate.setVisible(false);
    for (const r of this._rows) r.box.setVisible(false);
  }

  destroy(): void {
    this._plate.destroy();
    for (const r of this._rows) r.box.destroy();
  }
}
