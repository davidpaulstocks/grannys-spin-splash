/** The effect pools' shared pieces: a particle record, a floating word, the pool maker and the look constants. */

import type Phaser from 'phaser';

import { COLOUR } from '../../utils/colour';

export interface Particle {
  img: Phaser.GameObjects.Image;
  on: boolean;
  vx: number;
  vy: number;
  g: number;
  life: number;
  max: number;
  s0: number;
  s1: number;
  spin: number;
  homeX: number;
  homeY: number;
  homeAt: number;
}

export interface FloatText {
  text: Phaser.GameObjects.Text;
  on: boolean;
  life: number;
  max: number;
  vy: number;
}

export const DEPTH_FX = 30;
export const DEPTH_TEXT = 60;
export const TRAIL_LIFE = 0.28;
export const COIN_HOME_AFTER = 0.32;
export const COIN_HOME_PULL = 2600;
export const CONFETTI = [
  COLOUR.grannyPink,
  COLOUR.sunnyGold,
  COLOUR.mintGreen,
  COLOUR.waterBlue,
  COLOUR.heatOrange,
];

export function makePool(scene: Phaser.Scene, key: string, cap: number, scale: number): Particle[] {
  return Array.from({ length: cap }, () => ({
    img: scene.add.image(0, 0, key).setDepth(DEPTH_FX).setScale(scale).setVisible(false),
    on: false,
    vx: 0,
    vy: 0,
    g: 0,
    life: 0,
    max: 1,
    s0: 1,
    s1: 1,
    spin: 0,
    homeX: 0,
    homeY: 0,
    homeAt: Infinity,
  }));
}
