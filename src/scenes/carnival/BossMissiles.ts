/** The boss's missile pool: launched from attack patterns, shot down by water or landing by Granny (never the end of the run). */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../utils/bake';
import { view } from '../../utils/view';
import { MISSILE_CAP, MISSILE_SIZE } from './boss.data';
import { ART } from './carnivalArt';

export interface Missile {
  img: Phaser.GameObjects.Image;
  on: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  wait: number;
  id: number;
}

const DEPTH = 22;
const LAND_PAD_PX = 50;
const PULSE = 0.12;
const OFF_SIDE_PX = 80;
const SPIN = 4;
const PULSE_SPEED = 14;
const SIZE_BOOST = 1.1;
const ID_BASE = 100000;

export class BossMissiles {
  readonly list: Missile[];

  constructor(
    scene: Phaser.Scene,
    private readonly _land: (x: number) => void,
  ) {
    this.list = Array.from({ length: MISSILE_CAP }, (_, i) => ({
      img: scene.add
        .image(0, 0, ART.missile)
        .setDepth(DEPTH)
        .setScale(BAKED_SCALE)
        .setVisible(false),
      on: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      wait: 0,
      id: ID_BASE + i,
    }));
  }

  /** Puts one missile in flight (none if the pool is full). */
  launch(x: number, y: number, vx: number, vy: number): void {
    const m = this.list.find((q) => !q.on);
    if (!m) return;
    m.on = true;
    m.x = x;
    m.y = y;
    m.vx = vx;
    m.vy = vy;
    m.img.setVisible(true);
  }

  /** Takes one out of play. */
  remove(m: Missile): void {
    m.on = false;
    m.img.setVisible(false);
  }

  /** Takes every live missile out, calling `each` for any that was in flight. */
  clear(each: (m: Missile) => void): void {
    for (const m of this.list) {
      if (!m.on) continue;
      each(m);
      this.remove(m);
    }
  }

  /** Flies them for `dt` seconds; one that reaches the floor lands. */
  step(dt: number, age: number): void {
    const landY = view.bottom - LAND_PAD_PX;
    for (const m of this.list) {
      if (!m.on) continue;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      const pulse = 1 + PULSE * Math.sin(age * PULSE_SPEED + m.id);
      m.img
        .setPosition(m.x, m.y)
        .setScale(BAKED_SCALE * (MISSILE_SIZE / 60) * pulse * SIZE_BOOST)
        .setRotation(age * SPIN);
      if (m.y >= landY) {
        this.remove(m);
        this._land(m.x);
      } else if (m.x < view.left - OFF_SIDE_PX || m.x > view.right + OFF_SIDE_PX) this.remove(m);
    }
  }

  destroy(): void {
    for (const m of this.list) m.img.destroy();
  }
}
