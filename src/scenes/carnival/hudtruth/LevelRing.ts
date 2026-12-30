/**
 * The level as a thin ring round the launcher's pouch (the lean HUD hid the level bar; wide enough to clear the 3D launcher, see `hudtruth.data.ts`): it fills with the
 * pops toward the next level, turns Mint Green while a level is owed, and bursts a gold ring when a level is
 * given. Baked: the track is one picture and the fill is one of `steps` pictures, each baked the first time it
 * is needed, so a frame only swaps a picture.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { LEVEL_RING } from './hudtruth.data';
import { ringStep } from './hudtruthRules';

const HALF_PAD = 6;

function key(kind: 'track' | 'gold' | 'mint' | 'burst', step: number, r: number): string {
  return `hudtruth_ring_${kind}_${step}_${r}`;
}

/** Bakes ring picture (`kind`, `step`) at radius `r` if it is not there. */
function bake(
  scene: Phaser.Scene,
  kind: 'track' | 'gold' | 'mint' | 'burst',
  step: number,
  r: number,
): string {
  const k = key(kind, step, r);
  const S = LEVEL_RING.strokePx;
  bakeGraphics(scene, k, r + S + HALF_PAD, (g) => {
    const start = Math.PI;
    const end = start + (Math.PI * 2 * step) / LEVEL_RING.steps;
    const stroke = (w: number, colour: number, alpha: number, to: number): void => {
      g.lineStyle(w, colour, alpha);
      g.beginPath();
      g.arc(0, 0, r, start, to, false);
      g.strokePath();
    };
    const full = start + Math.PI * 2 - 0.0001;
    if (kind === 'track') {
      stroke(S + 4, COLOUR.ink, LEVEL_RING.trackAlpha, full);
      stroke(S, COLOUR.cloud, LEVEL_RING.trackAlpha + 0.1, full);
    } else if (kind === 'burst') {
      stroke(S + 4, COLOUR.ink, 0.9, full);
      stroke(S, COLOUR.sunnyGold, 1, full);
    } else {
      stroke(S + 4, COLOUR.ink, 0.9, end);
      stroke(S, kind === 'mint' ? COLOUR.mintGreen : COLOUR.sunnyGold, LEVEL_RING.fillAlpha, end);
    }
  });
  return k;
}

export class LevelRing {
  private readonly _track: Phaser.GameObjects.Image;
  private readonly _fill: Phaser.GameObjects.Image;
  private readonly _burst: Phaser.GameObjects.Image;
  private _alpha = 0;
  private _shown = 0;
  private _level = -1;
  private _popMs: number = LEVEL_RING.popMs;
  private _burstMs: number = LEVEL_RING.burstMs;

  constructor(private readonly _scene: Phaser.Scene) {
    const d = LEVEL_RING.depth;
    this._track = _scene.add.image(0, 0, '__WHITE').setDepth(d).setVisible(false);
    this._fill = _scene.add
      .image(0, 0, '__WHITE')
      .setDepth(d + 1)
      .setVisible(false);
    this._burst = _scene.add
      .image(0, 0, '__WHITE')
      .setDepth(d + 2)
      .setVisible(false);
  }

  /** One frame: the launcher's pouch at `at`, the fill `share`, the level held, `owed` a level earned and waiting, `on` whether the ring may show. */
  update(
    dtMs: number,
    at: { x: number; y: number },
    share: number,
    level: number,
    owed: boolean,
    on: boolean,
  ): void {
    const dt = dtMs / 1000;
    this._alpha = Math.max(0, Math.min(1, this._alpha + (on ? 1 : -1) * LEVEL_RING.fadePerS * dt));
    if (this._level >= 0 && level > this._level) {
      this._popMs = 0;
      this._burstMs = 0;
      this._shown = 0;
    }
    this._level = level;
    // A level just given empties the ring; it then fills toward the next.
    const target = owed ? 1 : share;
    this._shown += (target - this._shown) * Math.min(1, LEVEL_RING.easePerS * dt);
    this._popMs += dtMs;
    this._burstMs += dtMs;
    const burst = this._burstMs < LEVEL_RING.burstMs;
    const visible = this._alpha > 0.01 || burst;
    if (!visible) {
      this._track.setVisible(false);
      this._fill.setVisible(false);
      this._burst.setVisible(false);
      return;
    }
    const r = LEVEL_RING.radiusPx[view.portrait ? 'portrait' : 'landscape'];
    const step = owed ? LEVEL_RING.steps : ringStep(this._shown);
    const k =
      this._popMs < LEVEL_RING.popMs
        ? 1 + (LEVEL_RING.popScale - 1) * Math.sin(Math.PI * (this._popMs / LEVEL_RING.popMs))
        : 1;
    this._track.setTexture(bake(this._scene, 'track', 0, r));
    this._track
      .setPosition(at.x, at.y)
      .setVisible(this._alpha > 0.01)
      .setAlpha(this._alpha);
    this._place(this._track, k);
    if (step > 0) {
      this._fill.setTexture(bake(this._scene, owed ? 'mint' : 'gold', step, r));
      this._fill
        .setPosition(at.x, at.y)
        .setVisible(this._alpha > 0.01)
        .setAlpha(this._alpha);
      this._place(this._fill, k);
    } else this._fill.setVisible(false);
    if (burst) {
      const t = this._burstMs / LEVEL_RING.burstMs;
      this._burst.setTexture(bake(this._scene, 'burst', 0, r));
      this._burst
        .setPosition(at.x, at.y)
        .setVisible(true)
        .setAlpha(1 - t);
      this._place(this._burst, 1 + (LEVEL_RING.burstScale - 1) * t);
    } else this._burst.setVisible(false);
  }

  /** Sets an image's scale to the baked density times `k`. */
  private _place(img: Phaser.GameObjects.Image, k: number): void {
    img.setScale(BAKED_SCALE * k);
  }

  destroy(): void {
    this._track.destroy();
    this._fill.destroy();
    this._burst.destroy();
  }
}
