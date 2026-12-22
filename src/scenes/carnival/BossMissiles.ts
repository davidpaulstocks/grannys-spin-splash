/** The boss's missile pool: launched from attack patterns, shot down by water or landing by Granny (never the end of the run). */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../utils/bake';
import { view } from '../../utils/view';
import { MISSILE_CAP, MISSILE_SIZE } from './boss.data';
import { BOMB_ART } from './bossBombArt';
import { ART } from './carnivalArt';
import { COLOUR } from '../../utils/colour';
import { MissileWarnings } from './MissileWarnings';
import { JeopardyWarnings } from './jeopardy/JeopardyWarnings';
import { lineSpeed } from './jeopardy/jeopardyRules';
import { activeJeopardy } from './jeopardy/jeopardyRuntime';
import { playBottom } from './playArea';

export interface Missile {
  img: Phaser.GameObjects.Image;
  /** The lit fuse's spark. */
  spark: Phaser.GameObjects.Image;
  on: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  wait: number;
  id: number;
  /** Aimed at Granny (jeopardy): the only kind that can hurt her and the only kind that gets a warning. */
  aimed: boolean;
}

const DEPTH = 22;
const LAND_PAD_PX = 50;
const PULSE = 0.12;
const OFF_SIDE_PX = 80;
const WOBBLE = 0.22;
const WOBBLE_SPEED = 9;
const SPARK_DX = 20;
const SPARK_DY = -40;
const PULSE_SPEED = 14;
const SIZE_BOOST = 1.4;
const ID_BASE = 100000;

export class BossMissiles {
  readonly list: Missile[];

  constructor(
    scene: Phaser.Scene,
    private readonly _land: (x: number, aimed: boolean) => void,
  ) {
    this.list = Array.from({ length: MISSILE_CAP }, (_, i) => ({
      img: scene.add
        .image(0, 0, BOMB_ART.bomb)
        .setDepth(DEPTH)
        .setScale(BAKED_SCALE)
        .setVisible(false),
      spark: scene.add
        .image(0, 0, ART.spark)
        .setDepth(DEPTH + 1)
        .setTint(COLOUR.sunnyGold)
        .setVisible(false),
      on: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      wait: 0,
      id: ID_BASE + i,
      aimed: true,
    }));
    this._warn = activeJeopardy() ? new JeopardyWarnings(scene) : new MissileWarnings(scene);
  }

  private readonly _warn: MissileWarnings | JeopardyWarnings;

  /** Puts one missile in flight (none if the pool is full). */
  launch(x: number, y: number, vx: number, vy: number, aimed = true): void {
    const m = this.list.find((q) => !q.on);
    if (!m) return;
    m.on = true;
    m.x = x;
    m.y = y;
    m.vx = vx;
    m.vy = vy;
    m.aimed = aimed;
    m.img.setVisible(true);
    m.spark.setVisible(true);
  }

  /** Takes one out of play. */
  remove(m: Missile): void {
    m.on = false;
    m.img.setVisible(false);
    m.spark.setVisible(false);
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
      const fast = activeJeopardy() ? lineSpeed(m.aimed, m.y, playBottom()) : 1;
      m.x += m.vx * dt * fast;
      m.y += m.vy * dt * fast;
      const pulse = 1 + PULSE * Math.sin(age * PULSE_SPEED + m.id);
      const sc = BAKED_SCALE * (MISSILE_SIZE / 60) * pulse * SIZE_BOOST;
      const tilt = Math.sin(age * WOBBLE_SPEED + m.id) * WOBBLE;
      m.img.setPosition(m.x, m.y).setScale(sc).setRotation(tilt);
      const flick = 0.7 + 0.6 * Math.abs(Math.sin(age * 31 + m.id));
      m.spark
        .setPosition(m.x + SPARK_DX * sc, m.y + SPARK_DY * sc)
        .setScale(1.3 * flick * sc)
        .setRotation(age * 5);
      if (m.y >= landY) {
        this.remove(m);
        this._land(m.x, m.aimed);
      } else if (m.x < view.left - OFF_SIDE_PX || m.x > view.right + OFF_SIDE_PX) this.remove(m);
    }
    this._warn.update(
      this.list.map((m) => (m.on ? m : null)),
      landY,
      age,
    );
  }

  destroy(): void {
    for (const m of this.list) {
      m.img.destroy();
      m.spark.destroy();
    }
    this._warn.destroy();
  }
}
