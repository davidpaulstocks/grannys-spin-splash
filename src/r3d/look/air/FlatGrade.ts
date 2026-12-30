/**
 * The grade and the lights of a place that stands as its painted picture (no 3D stage): a baked multiply picture over the backdrop (the row's warm lights, cool shadows,
 * darker corners, drifting with the waves) and a few soft additive lights where the painting already has a lamp, sun, window or screen. Under the creatures and the HUD,
 * so only the world is graded. Two draws for the tint and a handful of small light sprites; nothing is traced per frame.
 */

import Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { view } from '../../../utils/view';
import { GLOW } from '../glow/glow.data';
import { bakeGlow } from '../glow/glowArt';
import { lookProgress } from './lookDrift';
import { FLAT, lookOf, type PlaceLook } from './placeLook.data';
import { driftTint, flatPixels, glowAlpha } from './placeLookRules';

const TINT_PX = { w: 24, h: 48 } as const;
const GRADE_DEPTH = -99;
const OVERSCAN = 40;

const hex = (c: readonly number[]): number => ((Math.round(255 * (c[0] ?? 1)) << 16) | (Math.round(255 * (c[1] ?? 1)) << 8) | Math.round(255 * (c[2] ?? 1))) >>> 0;

export class FlatGrade {
  private readonly _look: PlaceLook;
  private _tint: Phaser.GameObjects.Image | null = null;
  private readonly _lights: Phaser.GameObjects.Image[] = [];
  private _tS = 0;
  private _box = '';

  constructor(
    _scene: Phaser.Scene,
    private readonly _place: string,
  ) {
    this._look = lookOf(_place);
    const key = `v1_grade_${_place}`;
    if (!_scene.textures.exists(key)) {
      const t = _scene.textures.createCanvas(key, TINT_PX.w, TINT_PX.h);
      if (t) {
        const img = t.context.createImageData(TINT_PX.w, TINT_PX.h);
        img.data.set(flatPixels(this._look, TINT_PX.w, TINT_PX.h));
        t.context.putImageData(img, 0, 0);
        t.refresh();
      }
    }
    this._tint = _scene.add.image(0, 0, key).setDepth(GRADE_DEPTH).setBlendMode(Phaser.BlendModes.MULTIPLY);
    const glow = bakeGlow(_scene);
    const lights = LOW_POWER ? this._look.glows.slice(0, GLOW.placeLowMax) : this._look.glows;
    for (const g of lights)
      this._lights.push(
        _scene.add.image(0, 0, glow).setDepth(GLOW.placeDepth).setBlendMode(Phaser.BlendModes.ADD).setTint(hex(g.rgb)),
      );
    this._lay();
  }

  private _lay(): void {
    const box = `${view.centreX},${view.centreY},${view.width},${view.height}`;
    if (box === this._box) return;
    this._box = box;
    this._tint?.setPosition(view.centreX, view.centreY).setDisplaySize(view.width + OVERSCAN, view.height + OVERSCAN);
    this._look.glows.slice(0, this._lights.length).forEach((g, i) => {
      const d = (g.r * 2 * view.width) / GLOW.texPx;
      this._lights[i]?.setPosition(view.left + g.x * view.width, view.top + g.y * view.height).setScale(d);
    });
  }

  /** Once a frame: the view's shape, the glows' slow breath and the drift of the tint. */
  step(dtMs: number): void {
    this._tS += Math.min(dtMs, 50) / 1000;
    this._lay();
    this._tint?.setTint(hex(driftTint(this._place, lookProgress())));
    if (LOW_POWER) {
      for (const [i, l] of this._lights.entries()) l.setAlpha((this._look.glows[i]?.a ?? 0) * FLAT.glowGain);
      return;
    }
    for (const [i, l] of this._lights.entries()) {
      const g = this._look.glows[i];
      if (g) l.setAlpha(glowAlpha(g.a * FLAT.glowGain, g.pulse ?? 0, g.hz ?? 0.3, this._tS, i * 0.37));
    }
  }

  destroy(): void {
    this._tint?.destroy();
    for (const l of this._lights) l.destroy();
    this._lights.length = 0;
  }
}
