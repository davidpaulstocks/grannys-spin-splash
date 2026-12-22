/** Bakes a blaster's ammo (its drawn thing) into one texture, and turns it as it flies. */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { THINGS } from '../../../entities/waterParticle/projectiles/kit/things';
import type { Ammo } from './ammo.data';

/** Radius of the baked thing, px, and the half size of its texture. */
const THING_R = 26;
const HALF = 38;
const TUMBLE_RAD_PER_MS = 0.008;
const SWAY_RAD = 0.4;

/** The texture key for a blaster's ammo. */
export const ammoKey = (gunId: string): string => `lau_ammo_${gunId}`;

/** Bakes the ammo (idempotent) and returns its key. */
export function bakeAmmo(scene: Phaser.Scene, gunId: string, ammo: Ammo): string {
  const key = ammoKey(gunId);
  bakeGraphics(scene, key, HALF, (g) =>
    THINGS[ammo.thing]({
      g,
      r: THING_R,
      colour: ammo.colour,
      accent: ammo.accent,
      seq: 0,
      time: 0,
    }),
  );
  return key;
}

/** The rotation of a flying thing: nose first, tumbling, upright or swaying. */
export function ammoRotation(
  motion: Ammo['motion'],
  flight: number,
  ms: number,
  seed: number,
): number {
  if (motion === 'nose') return flight;
  if (motion === 'tumble') return seed + ms * TUMBLE_RAD_PER_MS;
  if (motion === 'sway') return Math.sin(ms * 0.009 + seed) * SWAY_RAD;
  return 0;
}
