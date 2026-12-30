/**
 * The pictures of the boss's ammo: each villain's painted missile (fetched with the boss's own
 * pictures, never at start-up) and the small white shapes, baked once, that trails, pops, landing
 * marks, the danger glow and the heat at the screen's edges are made of.
 */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';
import { queuePicture } from '../../../utils/onDemandArt';
import { featureOn } from '../../../systems/featureSwitch';
import { BOMB_ART } from '../bossBombArt';
import { paintAmmoHalo, paintHeat } from '../standins/paintedLight';
import type { AmmoDef, BitId } from './ammo.types';
import { ammoFor } from './bossAmmo.data';

/** The texture key and the path of a painted missile. */
export const ammoKey = (id: string): string => `carn_ammo_${id}`;
export const ammoPath = (id: string): string => `sprites/villains/ammo/${id}.webp`;

/** Kill switch for the painted bomb, alien orb, landing decal and warning sign (`?ammoart=0` where test links work). */
export const AMMOART_ON = true;
export const ammoArtOn = (): boolean => featureOn('ammoart', AMMOART_ON);

/** The painted extras (`tools/cut-ammo.py`, docs/R3D_ASSET_LOG.md): the bomb and the alien's orb, the red landing decal, the warning sign. */
export const AMMO_PIC = {
  bomb: 'carn_ammo_bomb',
  landing: 'carn_ammo_landing',
  warn: 'carn_ammo_warn',
} as const;
const picPath = (name: string): string => `sprites/ammo/${name}.webp`;

/** The texture a missile is drawn with: its painting when it is in, else the painted bomb, else the baked one. */
export function ammoTexture(scene: Phaser.Scene, def: AmmoDef): string {
  const key = ammoKey(def.id);
  if (def.id !== 'bomb') return scene.textures.exists(key) ? key : BOMB_ART.bomb;
  return scene.textures.exists(AMMO_PIC.bomb) ? AMMO_PIC.bomb : BOMB_ART.bomb;
}

/** Queues a place's missile picture on the scene's loader (call from `preload`, with the boss's art). */
export function queueAmmoArt(scene: Phaser.Scene, placeId: string): void {
  const def = ammoFor(placeId);
  if (def.id !== 'bomb') queuePicture(scene, ammoKey(def.id), ammoPath(def.id));
  else if (ammoArtOn()) queuePicture(scene, AMMO_PIC.bomb, picPath(placeId === 'space' ? 'alien' : 'bomb'));
  if (ammoArtOn()) {
    queuePicture(scene, AMMO_PIC.landing, picPath('landing'));
    queuePicture(scene, AMMO_PIC.warn, picPath('warn'));
  }
}

export const AMMO_ART = {
  bit: (id: BitId): string => `carn_ammo_bit_${id}`,
  /** A soft round glow (the danger halo behind an aimed missile). */
  halo: 'carn_ammo_halo',
  /** A flat blot (the mark a landed missile leaves). */
  mark: 'carn_ammo_mark',
  /** A warm glow round the screen's edge, hollow in the middle. */
  heat: 'carn_ammo_heat',
  /** The same glow in Sunny Gold: the boss's arrival as a celebration. */
  heatGold: 'carn_ammo_heat_gold',
} as const;

const BIT_R = 12;
const HALO_R = 64;
const HEAT_W = 160;
const HEAT_H = 90;
const HEAT_STEPS = 11;
const HEAT_BAND = 5;
/** The heat's outer rings: Heat Orange a little deeper. */
const HEAT_EDGE = shade(COLOUR.heatOrange, 0.88);
const GOLD_EDGE = shade(COLOUR.sunnyGold, 0.9);
const WHITE = 0xffffff;

const BITS: Readonly<Record<BitId, (g: Phaser.GameObjects.Graphics) => void>> = {
  puff: (g) => {
    g.fillStyle(WHITE, 0.35).fillCircle(0, 0, 11);
    g.fillStyle(WHITE, 0.6).fillCircle(0, 0, 8);
    g.fillStyle(WHITE, 0.9).fillCircle(-1, -1, 5);
  },
  spark: (g) => {
    g.fillStyle(WHITE, 1).fillTriangle(0, -11, 3, 0, -3, 0).fillTriangle(0, 11, 3, 0, -3, 0);
    g.fillTriangle(-11, 0, 0, 3, 0, -3).fillTriangle(11, 0, 0, 3, 0, -3);
  },
  flame: (g) => {
    g.fillStyle(WHITE, 1).fillCircle(0, 4, 6).fillTriangle(-6, 3, 6, 3, 0, -11);
  },
  drip: (g) => {
    g.fillStyle(WHITE, 1).fillCircle(0, 3, 6).fillTriangle(-5, 1, 5, 1, 0, -10);
    g.fillStyle(WHITE, 0.6).fillCircle(-2, 3, 2);
  },
  leaf: (g) => {
    g.fillStyle(WHITE, 1).fillEllipse(0, 0, 20, 9);
    g.fillTriangle(8, -3, 8, 3, 12, 0).fillTriangle(-8, -3, -8, 3, -12, 0);
  },
  scrap: (g) => {
    g.fillStyle(WHITE, 1).fillRect(-8, -5, 16, 10);
    g.fillStyle(COLOUR.ink, 0.25).fillRect(-6, -2, 12, 1.5).fillRect(-6, 1.5, 9, 1.5);
  },
  bubble: (g) => {
    g.lineStyle(2.5, WHITE, 1).strokeCircle(0, 0, 9);
    g.fillStyle(WHITE, 0.25).fillCircle(0, 0, 8);
    g.fillStyle(WHITE, 0.9).fillCircle(-3, -4, 2);
  },
  flake: (g) => {
    g.lineStyle(3, WHITE, 1);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI;
      g.lineBetween(Math.cos(a) * -10, Math.sin(a) * -10, Math.cos(a) * 10, Math.sin(a) * 10);
    }
  },
  ring: (g) => {
    g.lineStyle(3.5, WHITE, 1).strokeEllipse(0, 0, 18, 12);
  },
  chunk: (g) => {
    g.fillStyle(WHITE, 1).fillPoints(
      [
        { x: -9, y: -3 },
        { x: -2, y: -9 },
        { x: 8, y: -5 },
        { x: 9, y: 4 },
        { x: -1, y: 9 },
        { x: -8, y: 5 },
      ],
      true,
    );
  },
};

/** Bakes the bits, the halo, the mark and the heat frame (idempotent). */
export function bakeAmmoArt(scene: Phaser.Scene): void {
  for (const bake of ammoArtBakes(scene)) bake();
}

/** The ammo's bakes one texture a job (each idempotent), for the warm-up to spread over frames before a boss comes. */
export function ammoArtBakes(scene: Phaser.Scene): (() => void)[] {
  const jobs = (Object.keys(BITS) as BitId[]).map(
    (id) => () => bakeGraphics(scene, AMMO_ART.bit(id), BIT_R, BITS[id]),
  );
  jobs.push(() => bakeAmmoGlows(scene));
  jobs.push(() => bakeHeat(scene, AMMO_ART.heat, COLOUR.heatOrange, HEAT_EDGE));
  jobs.push(() => bakeHeat(scene, AMMO_ART.heatGold, COLOUR.sunnyGold, GOLD_EDGE));
  return jobs;
}

function bakeAmmoGlows(scene: Phaser.Scene): void {
  paintAmmoHalo(scene, AMMO_ART.halo, HALO_R);
  bakeGraphics(scene, AMMO_ART.halo, HALO_R, (g) => {
    for (let i = 8; i >= 1; i--) g.fillStyle(WHITE, 0.1).fillCircle(0, 0, (HALO_R * i) / 8);
    g.lineStyle(5, WHITE, 0.9).strokeCircle(0, 0, HALO_R * 0.72);
  });
  bakeGraphicsRect(scene, AMMO_ART.mark, 40, 16, (g) => {
    g.fillStyle(WHITE, 1).fillEllipse(0, 0, 60, 20);
    g.fillEllipse(-26, 3, 20, 10).fillEllipse(24, -2, 22, 10).fillEllipse(6, 7, 26, 9);
  });
}

function bakeHeat(scene: Phaser.Scene, key: string, colour: number, edge: number): void {
  paintHeat(scene, key, { w: HEAT_W, h: HEAT_H, deep: HEAT_STEPS * HEAT_BAND }, colour, edge);
  bakeGraphicsRect(scene, key, HEAT_W, HEAT_H, (g) => {
    for (let i = 0; i < HEAT_STEPS; i++) {
      const inset = i * HEAT_BAND;
      const k = 1 - i / HEAT_STEPS;
      // A deeper orange at the very edge, warming inward: heat, never dark, and never red (red is a lost heart).
      g.lineStyle(HEAT_BAND + 0.5, i < 3 ? edge : colour, 0.95 * k * k);
      g.strokeRect(
        -HEAT_W + inset + HEAT_BAND / 2,
        -HEAT_H + inset + HEAT_BAND / 2,
        HEAT_W * 2 - inset * 2 - HEAT_BAND,
        HEAT_H * 2 - inset * 2 - HEAT_BAND,
      );
    }
  });
}
