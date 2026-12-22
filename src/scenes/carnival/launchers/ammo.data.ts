/** What each blaster's water bomb is shaped like: a drawn thing from the kit, in the blaster's colours. */

import { KIT_SHOTS } from '../../../entities/waterParticle/projectiles/kit/kitShots.data';
import type { KitShot, Motion } from '../../../entities/waterParticle/projectiles/kit/kit.types';
import type { ThingName } from '../../../entities/waterParticle/projectiles/kit/things';

export interface Ammo {
  readonly thing: ThingName;
  readonly motion: Motion;
  /** The thing's own main colour and accent. */
  readonly colour: number;
  readonly accent: number;
}

/** The blasters with no kit row (the older ladder and the owner's son's seven): their thing and how it turns. */
const OLDER: Readonly<Record<string, readonly [ThingName, Motion]>> = {
  pistol: ['drop', 'nose'],
  hose: ['wave', 'nose'],
  shark_soaker: ['fish', 'nose'],
  bubble_blitz: ['ring', 'tumble'],
  squirter: ['drop', 'nose'],
  slime_slinger: ['jelly', 'nose'],
  splashjr: ['ball', 'tumble'],
  hydro_blaster: ['wave', 'nose'],
  soaker3000: ['drop', 'nose'],
  blizzard_blaster: ['snowflake', 'tumble'],
  thunder_soaker: ['bolt', 'nose'],
  inferno: ['flame', 'nose'],
  rainbow_rocket: ['rocket', 'nose'],
  turbo_tornado: ['vortex', 'nose'],
  dragon_drencher: ['flame', 'nose'],
  neptunes_trident: ['lance', 'nose'],
  galaxy_blaster: ['star', 'tumble'],
  mega_cannon: ['ball', 'upright'],
  volcano_blaster: ['rock', 'tumble'],
  unicorn_sparkler: ['star', 'tumble'],
  kraken_cannon: ['jelly', 'nose'],
  star_pony: ['star', 'tumble'],
  robo_rex: ['bolt', 'nose'],
  phoenix_fury: ['flame', 'nose'],
  snake_blaster: ['wave', 'nose'],
  chicken_egg_blaster: ['coconut', 'tumble'],
  pineapple_blaster: ['pumpkin', 'tumble'],
  peacock_blaster: ['leaf', 'nose'],
  hover_suck_blaster: ['vortex', 'nose'],
  crystal_blaster: ['gem', 'tumble'],
  stretch_blue_blaster: ['bean', 'nose'],
  macaron_blaster: ['holeball', 'tumble'],
};

/** The ammo for a blaster: its kit row's first thing, or the table's, in the blaster's own colours. */
export function ammoFor(gunId: string, colour: number, accent: number): Ammo {
  const row = (KIT_SHOTS as Readonly<Record<string, KitShot<ThingName>>>)[gunId];
  if (row)
    return {
      thing: row.things[0] as ThingName,
      motion: row.motion,
      colour: row.palette?.[0] ?? colour,
      accent,
    };
  const [thing, motion] = OLDER[gunId] ?? (['drop', 'nose'] as const);
  return { thing, motion, colour, accent };
}

/** True for a blaster whose ammo is set by a kit row or the table (used by the tests). */
export function hasAmmo(gunId: string): boolean {
  return gunId in KIT_SHOTS || gunId in OLDER;
}
