/** The one splat of a hit: on the frame of contact, still while the creature is held, then its ring breaks and it is gone. Painted (a tinted burst and its white core); a baked crown until the painting is in. */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { putInWorld, takeFromWorld } from '../clarity/inWorld';
import { CROWN_R, WATER_ART } from '../water/waterTextures';
import { FX_ART } from './fxArt.data';
import { fxReady } from './fxLoad';
import { HIT_SPLAT } from './hitfeel.data';
import { splatFrame } from './splatRules';

type Img = Phaser.GameObjects.Image;

interface Splat {
  readonly img: Img;
  /** The hot core, never tinted, laid over the first frames of the burst. */
  readonly core: Img;
  born: number;
  /** When its hold ends. */
  from: number;
  wide: number;
  painted: boolean;
  shown: number;
}

export class Splats {
  private readonly _all: Splat[];

  constructor(private readonly _scene: Phaser.Scene) {
    const make = (depth: number): Img =>
      _scene.add.image(0, 0, WATER_ART.crown).setDepth(depth).setVisible(false);
    this._all = Array.from({ length: HIT_SPLAT.pool }, () => ({
      img: make(HIT_SPLAT.depth),
      core: make(HIT_SPLAT.depth + 0.01),
      born: 0,
      from: 0,
      wide: 1,
      painted: false,
      shown: 0,
    }));
    putInWorld(...this._all.flatMap((s) => [s.img, s.core]));
  }

  /** A splat `wide` px across at (x, y), held for `holdMs` from `now`; frames are `frameMs` long. */
  show(
    x: number,
    y: number,
    wide: number,
    tint: number,
    holdMs: number,
    now: number,
    frameMs: number,
  ): void {
    const s =
      this._all.find((q) => !q.img.visible) ??
      this._all.reduce((a, b) => (b.from < a.from ? b : a), this._all[0] as Splat);
    const art = FX_ART.splat;
    s.painted = fxReady(this._scene, art) && fxReady(this._scene, FX_ART.splatCore);
    // A slow phone shows the full burst at once: its first frame may be the only one of the hold.
    s.born = frameMs > HIT_SPLAT.frameMs * 2 ? now - HIT_SPLAT.frameMs : now;
    s.from = now + holdMs;
    s.wide = wide;
    s.shown = -1;
    const turn = Math.random() * Math.PI * 2;
    s.img.setPosition(x, y).setTint(tint).setRotation(turn).setVisible(true);
    s.core.setPosition(x, y).setRotation(turn).setVisible(false);
    if (!s.painted) s.img.setTexture(WATER_ART.crown);
    this._pose(s, now);
  }

  private _pose(s: Splat, now: number): void {
    const f = splatFrame(now - s.born, now - s.from);
    if (!f) {
      s.img.setVisible(false);
      s.core.setVisible(false);
      return;
    }
    if (!s.painted) {
      s.img.setScale((s.wide / (CROWN_R * 2)) * BAKED_SCALE * f.grow).setAlpha(f.alpha);
      return;
    }
    if (f.frame !== s.shown) {
      s.shown = f.frame;
      s.img.setTexture(FX_ART.splat.key, f.frame);
      s.core.setVisible(f.frame < FX_ART.splatCore.frames);
      if (s.core.visible) s.core.setTexture(FX_ART.splatCore.key, f.frame);
    }
    const drawn = (s.wide / HIT_SPLAT.fills) * f.grow;
    s.img.setScale(drawn / FX_ART.splat.frameWidth).setAlpha(f.alpha);
    s.core.setScale(drawn / FX_ART.splatCore.frameWidth).setAlpha(f.alpha);
  }

  update(now: number): void {
    for (const s of this._all) if (s.img.visible) this._pose(s, now);
  }

  destroy(): void {
    takeFromWorld(...this._all.flatMap((s) => [s.img, s.core]));
    for (const s of this._all) {
      s.img.destroy();
      s.core.destroy();
    }
  }
}
