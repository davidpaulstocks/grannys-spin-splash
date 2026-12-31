/** One place in a boss's missile pool, and what a duel may dress a missile in (kept apart so the pool stays small). */

import type Phaser from 'phaser';

import { COLOUR } from '../../../utils/colour';
import { AMMO_ART } from './ammoArt';
import type { FlightSpec } from './ammo.types';

/** What makes one missile special: the duel's gold thing. Null for every other. */
export interface MissileDress {
  /** Its size against his ordinary aimed one, and the colour of the glow behind it. */
  readonly sizeScale: number;
  readonly glow: number;
  /** After it has flown a frame. */
  follow(m: Missile, img: Phaser.GameObjects.Image): void;
  /** It has left the pool, however. */
  gone(): void;
  /** It reached her hands, and the game has been told. */
  landed(): void;
}

export interface Missile {
  img: Phaser.GameObjects.Image;
  /** The danger glow behind one that can hurt. */
  halo: Phaser.GameObjects.Image;
  on: boolean;
  x: number;
  y: number;
  /** What the rest of the game reads as its speed: `vy` is set so the time to the play line comes out right. */
  vx: number;
  vy: number;
  id: number;
  /** Aimed at Granny (jeopardy): the only kind that can hurt her. */
  aimed: boolean;
  /** Can cost something if it lands: the aimed ones with hearts on, every one with them off. */
  threat: boolean;
  /** A threat that comes down in the launcher zone: the only kind with a landing warning (`warnRules.ts`). */
  warn: boolean;
  /** How close a bolt must come, px. */
  hitR: number;
  flight: FlightSpec;
  /** Seconds since it left. */
  t: number;
  flip: boolean;
  sizePx: number;
  rot: number;
  dress: MissileDress | null;
}

export const MISSILE_DEPTH = 22;
const ID_BASE = 100000;
const NO_FLIGHT: FlightSpec = {
  from: { x: 0, y: 0 },
  via: { x: 0, y: 0 },
  entry: { x: 0, y: 0 },
  to: { x: 0, y: 0 },
  warnS: 1,
  diveS: 1,
  aimed: false,
  reachPx: 0,
  side: 1,
  seed: 0,
};

/** The glow behind a missile that can hurt. */
export const dangerGlow = (hearts: boolean): number => (hearts ? COLOUR.heatOrange : COLOUR.danger);

/** Place number `i`, empty. */
export function missileSlot(
  scene: Phaser.Scene,
  texture: string,
  i: number,
  hearts: boolean,
  sizePx: number,
): Missile {
  return {
    halo: scene.add
      .image(0, 0, AMMO_ART.halo)
      .setDepth(MISSILE_DEPTH - 1)
      .setTint(dangerGlow(hearts))
      .setVisible(false),
    img: scene.add.image(0, 0, texture).setDepth(MISSILE_DEPTH).setVisible(false),
    on: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    id: ID_BASE + i,
    aimed: true,
    threat: true,
    warn: true,
    hitR: 0,
    flight: NO_FLIGHT,
    t: 0,
    flip: false,
    sizePx,
    rot: 0,
    dress: null,
  };
}
