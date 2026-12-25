/**
 * The place's goal, always in sight: three padlock pips under the corner cage, on a soft dark plate. A
 * pip is the painted padlock, gold and whole while it is locked; the next one to break breathes; when its
 * padlock breaks it jolts and smashes (its painted pieces fly, gold shards and a ring) and is gone, its
 * slot left empty, so the row shows the locks still holding the singer (owner, 2026-12-25: "it's weird the
 * cages gain padlocks as the player progresses. They should smash away"). They wait for the close-up to
 * land, and step aside (fade) while the cage is the climax in the middle of the stage. Pictures only,
 * baked plate, no per-frame Graphics.
 */

import type Phaser from 'phaser';

import { bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import type { CarnivalFx } from '../CarnivalFx';
import { PadlockBreak } from '../goal/PadlockBreak';
import { pipSmash, pipsBroken } from './closeUpRules';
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
  /** One burst of painted pieces per pip (a pool of hidden pictures each). */
  private readonly _bursts: PadlockBreak[] = [];
  /** Ms since each pip's padlock broke (-1: still locked). */
  private readonly _popMs = [-1, -1, -1];
  /** Whether each broken pip has smashed yet. */
  private readonly _smashed = [false, false, false];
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
      this._bursts.push(new PadlockBreak(_scene, { ms: PIPS.burstMs }));
    }
  }

  update(dtMs: number): void {
    this._ms += dtMs;
    for (const b of this._bursts) b.step(dtMs);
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
      const k = pipSmash(this._popMs[i] ?? -1, PIPS.smashMs, PIPS.smashPeak);
      if (k === null) {
        if (!this._smashed[i]) this._smash(i, img, p);
        img.setVisible(false);
        return;
      }
      const key = lockKey(this._scene, false); // the painted padlock once it has loaded
      if (img.texture.key !== key) img.setTexture(key);
      let size = s * k;
      if (i === this._shown) {
        size *=
          1 +
          PIPS.breathe * (0.5 + 0.5 * Math.sin((this._ms / 1000) * PIPS.breathePerS * Math.PI * 2));
      }
      img.setVisible(true).setPosition(p.x, p.y).setAlpha(this._alpha);
      fitHeight(img, size);
    });
  }

  /** Pip `i` jolted and now smashes: its painted pieces fly, gold shards and a ring; it is gone. */
  private _smash(i: number, img: Phaser.GameObjects.Image, p: { x: number; y: number }): void {
    this._smashed[i] = true;
    if (this._alpha <= 0) return;
    const pose = {
      x: p.x,
      y: p.y,
      w: img.displayWidth,
      h: img.displayHeight,
      angle: 0,
    };
    this._bursts[i]?.play(pose, 0);
    this._fx.splash(p.x, p.y, PIPS.smashShards, 1, COLOUR.sunnyGold);
    this._fx.ring(p.x, p.y, 1.4, COLOUR.sunnyGold);
  }

  private _break(i: number, c: { x: number; y: number; r: number } | null): void {
    const img = this._pips[i];
    if (!img) return;
    this._popMs[i] = 0;
    this._onBreak(i);
    // Off screen (no cage, or faded away): it is simply gone, no burst nobody would see.
    if (!c || this._alpha <= 0) {
      this._popMs[i] = PIPS.smashMs;
      this._smashed[i] = true;
    }
  }

  /** A fresh cage (a new round): every pip shut again. */
  private _reset(): void {
    this._shown = 0;
    this._popMs.fill(-1);
    this._smashed.fill(false);
    for (const b of this._bursts) b.stop();
    for (const p of this._pips) p.setTexture(lockKey(this._scene, false)).setVisible(true);
  }

  destroy(): void {
    this._plate.destroy();
    for (const p of this._pips) p.destroy();
    for (const b of this._bursts) b.destroy();
  }
}
