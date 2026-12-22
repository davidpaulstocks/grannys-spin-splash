/** A villain's wordless taunts: a speech bubble over its head holding a picture (a crossed-out music note: "silence!"; an orange puff of steam: "angry!"). Baked once. */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import type { EmoteId } from './villains.data';

const KEYS: Readonly<Record<EmoteId, string>> = {
  silence: 'carn_emote_silence',
  anger: 'carn_emote_anger',
};
const HALF = 46;
const DEPTH = 15;
const POP_MS = 220;

/** Bakes both bubbles (a texture already made is left alone). */
export function bakeEmotes(scene: Phaser.Scene): void {
  for (const id of ['silence', 'anger'] as const) {
    bakeGraphics(scene, KEYS[id], HALF, (g) => {
      g.fillStyle(COLOUR.cloud, 1).fillCircle(0, -6, 34);
      g.fillTriangle(-16, 22, -34, 42, 2, 26);
      g.lineStyle(5, COLOUR.ink, 1).strokeCircle(0, -6, 34);
      if (id === 'silence') {
        g.fillStyle(COLOUR.ink, 1).fillEllipse(-7, 8, 19, 14);
        g.lineStyle(5, COLOUR.ink, 1).lineBetween(1, 6, 1, -20);
        g.lineBetween(1, -20, 16, -8);
        g.lineStyle(8, COLOUR.danger, 1).lineBetween(-22, -28, 22, 16);
      } else {
        // A puff of steam: three round clouds rising (four red diagonals read as a red cross, which
        // the splash-everything rules forbid).
        g.fillStyle(COLOUR.heatOrange, 1);
        g.fillCircle(-12, 4, 10).fillCircle(0, -8, 12).fillCircle(12, -20, 9);
        g.lineStyle(4, COLOUR.ink, 1);
        g.strokeCircle(-12, 4, 10).strokeCircle(0, -8, 12).strokeCircle(12, -20, 9);
      }
    });
  }
}

export class BossEmote {
  private readonly _img: Phaser.GameObjects.Image;
  private _left = 0;
  private _age = 0;

  constructor(scene: Phaser.Scene) {
    bakeEmotes(scene);
    this._img = scene.add.image(0, 0, KEYS.silence).setDepth(DEPTH).setVisible(false);
  }

  /** Pops bubble `id` for `ms`. */
  show(id: EmoteId, ms: number): void {
    this._img.setTexture(KEYS[id]).setVisible(true);
    this._left = ms;
    this._age = 0;
  }

  /** Takes the bubble away now. */
  hide(): void {
    this._left = 0;
    this._img.setVisible(false);
  }

  get visible(): boolean {
    return this._left > 0;
  }

  /** Per frame (world seconds), over (x, y). */
  update(dt: number, x: number, y: number): void {
    if (this._left <= 0) return;
    this._left -= dt * 1000;
    this._age += dt * 1000;
    if (this._left <= 0) {
      this._img.setVisible(false);
      return;
    }
    const pop = Math.min(1, this._age / POP_MS);
    const over = 1 + 0.25 * Math.sin(pop * Math.PI);
    const fade = Math.min(1, this._left / 200);
    this._img
      .setPosition(x, y + Math.sin(this._age * 0.012) * 4)
      .setScale(BAKED_SCALE * 1.5 * pop * over)
      .setAlpha(fade);
  }

  destroy(): void {
    this._img.destroy();
  }
}
