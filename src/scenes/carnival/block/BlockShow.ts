/**
 * Plays a blocked throw where it was stopped: a star of white sparks, a shield's outline that swells off
 * the place, and the water thrown back the way it came. One set of pooled pictures a scene; it steps
 * itself with the scene and is gone with it. (The sound is `audio/blockClang.ts`, the buzz `feel/buzz.ts`.)
 */

import Phaser from 'phaser';

import { playBlockClang } from '../../../audio/blockClang';
import { waterSound } from '../../../audio/WaterSound';
import { featureOn } from '../../../systems/featureSwitch';
import { lightFx } from '../../../systems/lightFx';
import { BAKED_SCALE } from '../../../utils/bake';
import { view } from '../../../utils/view';
import { buzzBlock } from '../feel/buzz';
import { BLOCK, BLOCK_ON, BLOCK_PARAM } from './block.data';
import { BLOCK_ART, OUTLINE_HH, bakeBlockArt } from './blockArt';
import { streakVelocity, swell } from './blockRules';

interface Burst {
  readonly spark: Phaser.GameObjects.Image;
  readonly shield: Phaser.GameObjects.Image;
  readonly water: Phaser.GameObjects.Image[];
  ms: number;
  size: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  on: Block['on'];
}

/** The thing that stopped it, where it stands now; `hh`: a real shield's half-height, the outline then lies on it. */
export interface Stopper {
  readonly x: number;
  readonly y: number;
  readonly hh?: number;
}

export interface Block {
  readonly x: number;
  readonly y: number;
  /** The way the bounce goes. */
  readonly dx: number;
  readonly dy: number;
  /** A creature's shell rather than the villain's guard. */
  readonly small?: boolean;
  /** What stopped it: the outline goes with it (none: it stays where the throw landed). */
  readonly on?: () => Stopper;
  /** Its own sound in place of the clang, and no buzz: a duel's shield must not feel like a hit (false: nothing was heard). */
  readonly sound?: () => boolean;
}

const SHOWS = new WeakMap<Phaser.Scene, BlockShow>();
let on: boolean | null = null;

/** Whether blocks have their own look and sound this session. */
export function blockOn(): boolean {
  on ??= featureOn(BLOCK_PARAM, BLOCK_ON);
  return on;
}

/** The scene's show, made (and its pictures baked) the first time it is asked for: ask as the fight is built, not at the first block. */
export function blockShow(scene: Phaser.Scene): BlockShow {
  let s = SHOWS.get(scene);
  if (!s) {
    s = new BlockShow(scene);
    SHOWS.set(scene, s);
  }
  return s;
}

export class BlockShow {
  private readonly _bursts: Burst[];
  /** Blocks played (the read-out of the check). */
  played = 0;

  constructor(scene: Phaser.Scene) {
    bakeBlockArt(scene);
    const img = (key: string): Phaser.GameObjects.Image =>
      scene.add.image(0, 0, key).setDepth(BLOCK.depth).setVisible(false);
    const n = lightFx() ? BLOCK.water.lightCount : BLOCK.water.count;
    this._bursts = Array.from({ length: BLOCK.pool }, () => ({
      water: Array.from({ length: n }, () => img(BLOCK_ART.streak)),
      shield: img(BLOCK_ART.shield),
      spark: img(BLOCK_ART.spark),
      ms: Infinity,
      size: 1,
      x: 0,
      y: 0,
      dx: 0,
      dy: 1,
      on: undefined,
    }));
    const step = (_t: number, delta: number): void => this._update(Math.min(50, delta));
    scene.events.on(Phaser.Scenes.Events.UPDATE, step);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.events.off(Phaser.Scenes.Events.UPDATE, step);
      SHOWS.delete(scene);
    });
  }

  /** A throw was stopped: the clang, the buzz and the picture. */
  play(b: Block): void {
    this.played++;
    const pan = (b.x - view.centreX) / (view.width / 2);
    const loud = b.small ? 0.6 : 1;
    if (b.sound) b.sound();
    else {
      playBlockClang(pan, loud);
      waterSound.impact('metal', pan, 0.9 * loud);
      buzzBlock();
    }
    // The oldest gives way when every one is busy.
    const p = this._bursts.reduce((a, c) => (c.ms > a.ms ? c : a));
    Object.assign(p, { x: b.x, y: b.y, dx: b.dx, dy: b.dy, on: b.on });
    p.ms = 0;
    p.size = b.small ? BLOCK.small : 1;
    p.spark.setRotation((this.played * 0.7) % Math.PI);
    this._draw(p);
  }

  private _update(dt: number): void {
    for (const p of this._bursts) {
      if (p.ms === Infinity) continue;
      p.ms += dt;
      this._draw(p);
      if (p.ms > Math.max(BLOCK.spark.ms, BLOCK.shield.ms, BLOCK.water.ms)) p.ms = Infinity;
    }
  }

  private _draw(p: Burst): void {
    const star = swell(p.ms, BLOCK.spark);
    p.spark.setVisible(!!star);
    if (star)
      p.spark
        .setPosition(p.x, p.y)
        .setAlpha(star.alpha)
        .setScale(BAKED_SCALE * star.scale * p.size);
    this._outline(p);
    const w = BLOCK.water;
    const t = p.ms / 1000;
    const k = p.ms / w.ms;
    p.water.forEach((d, i) => {
      d.setVisible(k < 1);
      if (k >= 1) return;
      const v = streakVelocity(i, p.water.length, p.dx, p.dy);
      const vy = v.vy + w.fall * t;
      d.setPosition(p.x + v.vx * t * p.size, p.y + (v.vy * t + (w.fall * t * t) / 2) * p.size)
        .setRotation(Math.atan2(vy, v.vx))
        .setAlpha(k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4)
        .setScale(BAKED_SCALE * p.size * (1.15 - 0.4 * k));
    });
  }

  /** The outline: on the villain's shield it lies exactly over it, so there is never a second one beside it. */
  private _outline(p: Burst): void {
    const on = p.on?.();
    const ms = BLOCK.shield.ms;
    const s = swell(p.ms, on?.hh ? { ms, ...BLOCK.onShield } : BLOCK.shield);
    p.shield.setVisible(!!s);
    if (!s) return;
    const fit = on?.hh ? on.hh / OUTLINE_HH : p.size;
    p.shield
      .setPosition(on?.x ?? p.x, on?.y ?? p.y)
      .setAlpha(s.alpha)
      .setScale(BAKED_SCALE * s.scale * fit);
  }
}
