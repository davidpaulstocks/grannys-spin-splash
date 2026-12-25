/**
 * The place's goal, always in sight: three padlock pips under the corner cage, on a soft dark plate. A
 * pip is the painted padlock, dull while shut; the next one to break breathes; when its padlock breaks it
 * swells, turns gold and rings. They wait for the close-up to land, and step aside (fade) while the cage
 * is the climax in the middle of the stage. Pictures only, baked plate, no per-frame Graphics.
 */

import type Phaser from 'phaser';

import { bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import type { CarnivalFx } from '../CarnivalFx';
import { pipPop, pipsBroken } from './closeUpRules';
import { fitHeight, lockKey } from './padlockPip';
import { pipSize, pipSpot } from './pipLayout';
import { PIPS } from './purpose.data';

const DEPTH = 5.6;
const PLATE_KEY = 'purpose_pip_plate';
const FADE_PER_S = 6;

export interface PipsCage {
  /** The corner cage's middle and half-size now, or null when there is no cage. */
  centre(): { x: number; y: number; r: number } | null;
  /** Padlocks broken so far, and whether the climax has burst the last. */
  broken(): number;
  finaleBurst(): boolean;
  /** True while the pips should be out of the way (the close-up, the climax, the end of the place). */
  away(): boolean;
}

export class CagePips {
  private readonly _plate: Phaser.GameObjects.Image;
  private readonly _pips: Phaser.GameObjects.Image[] = [];
  private readonly _popMs = [-1, -1, -1];
  private _shown = 0;
  private _alpha = 0;
  private _ms = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _fx: CarnivalFx,
    private readonly _cage: PipsCage,
    private readonly _onBreak: (i: number) => void,
  ) {
    const s = pipSize();
    const w = s * 3 + PIPS.gapPx * 2 + 14;
    const h = s + 10;
    bakeGraphicsRect(_scene, PLATE_KEY, w / 2, h / 2, (g) => {
      g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    });
    this._plate = _scene.add
      .image(0, 0, PLATE_KEY)
      .setDepth(DEPTH - 0.01)
      .setAlpha(0);
    this._plate.setDisplaySize(w, h);
    for (let i = 0; i < 3; i++) {
      const img = _scene.add.image(0, 0, lockKey(_scene, false)).setDepth(DEPTH).setAlpha(0);
      fitHeight(img, s);
      this._pips.push(img);
    }
  }

  update(dtMs: number): void {
    this._ms += dtMs;
    const c = this._cage.centre();
    const want = c && !this._cage.away() ? 1 : 0;
    const step = (dtMs / 1000) * FADE_PER_S;
    this._alpha =
      Math.abs(want - this._alpha) <= step
        ? want
        : this._alpha + Math.sign(want - this._alpha) * step;
    const broken = pipsBroken(this._cage.broken(), this._cage.finaleBurst());
    if (broken < this._shown) this._reset();
    for (; this._shown < broken; this._shown++) this._break(this._shown, c);
    if (!c) {
      this._plate.setAlpha(0);
      for (const p of this._pips) p.setAlpha(0);
      return;
    }
    const cageH = c.r / 0.55;
    const s = pipSize();
    const mid = pipSpot(c.x, c.y, cageH, 1);
    this._plate.setPosition(mid.x, mid.y).setAlpha(this._alpha * PIPS.plateAlpha);
    this._pips.forEach((img, i) => {
      const p = pipSpot(c.x, c.y, cageH, i);
      const popped = this._popMs[i] ?? -1;
      if (popped >= 0) this._popMs[i] = popped + dtMs;
      let k = pipPop(this._popMs[i] ?? -1, PIPS.popMs, PIPS.popPeak);
      if (i === this._shown) {
        k *=
          1 +
          PIPS.breathe * (0.5 + 0.5 * Math.sin((this._ms / 1000) * PIPS.breathePerS * Math.PI * 2));
      }
      img.setPosition(p.x, p.y).setAlpha(this._alpha);
      fitHeight(img, s * k);
    });
  }

  private _break(i: number, c: { x: number; y: number; r: number } | null): void {
    const img = this._pips[i];
    if (!img) return;
    img.setTexture(lockKey(this._scene, true));
    this._popMs[i] = 0;
    this._onBreak(i);
    if (!c || this._alpha <= 0) return;
    const p = pipSpot(c.x, c.y, c.r / 0.55, i);
    this._fx.ring(p.x, p.y, 1.2, COLOUR.sunnyGold);
    this._fx.splash(p.x, p.y, 6, 0.6, COLOUR.sunnyGold);
  }

  /** A fresh cage (a new round): every pip shut again. */
  private _reset(): void {
    this._shown = 0;
    this._popMs.fill(-1);
    for (const p of this._pips) p.setTexture(lockKey(this._scene, false));
  }

  destroy(): void {
    this._plate.destroy();
    for (const p of this._pips) p.destroy();
  }
}
