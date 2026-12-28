/** Every number of the 3D shots. Lengths are logical px, or shares of the shot's radius where said. */

import type { LauncherId } from '../../scenes/carnival/launchers/launcher.types';
import type { ProjectileId, ProjectileSpec } from './projectile.types';

/** The most instances one batch may draw: each shot is two (itself and its outline), each bit one. */
export const PROJECTILE_CAPS = {
  shots: 20,
  bits: 80,
  shotsLow: 10,
  bitsLow: 40,
} as const;

/** How a bit is drawn: how much a droplet stretches at speed, how fast a scrap tumbles, when it starts to shrink. */
export const BIT = {
  stretchAt: 900,
  stretchMost: 0.9,
  tumble: 9,
  shrinkFrom: 0.5,
  sizeSpread: 0.5,
  lifeSpread: 0.3,
  /** A shot sheds no more than this many bits in one frame, however far it jumped. */
  mostAFrame: 4,
} as const;

/** The outline stands this far off a shot, px on screen. */
export const SHOT_INK_PX = 3.5;

const spec = (s: ProjectileSpec): ProjectileSpec => s;

export const PROJECTILES: Readonly<Record<ProjectileId, ProjectileSpec>> = {
  shark_balloon: spec({
    id: 'shark_balloon',
    spin: 0,
    wobble: 0.06,
    wobbleHz: 5,
    bit: 'drop',
    bits: [0x4db3e5, 0x9ad8f5, 0xeafaff],
    gravity: 900,
    trail: { everyPx: 29, size: 0.23, lifeS: 0.32, keep: 0.12, stray: 40 },
    burst: { count: 14, speed: 360, up: 160, towardEye: 420, size: 0.19, lifeS: 0.42 },
  }),
  bubble: spec({
    id: 'bubble',
    spin: 0.8,
    wobble: 0.09,
    wobbleHz: 3,
    bit: 'drop',
    bits: [0xf7dcef, 0xd9f3ee, 0xfbf0c9, 0xffffff],
    gravity: -120,
    trail: { everyPx: 43, size: 0.23, lifeS: 0.5, keep: 0.05, stray: 26 },
    burst: { count: 9, speed: 230, up: 40, towardEye: 200, size: 0.12, lifeS: 0.38 },
  }),
  water_rocket: spec({
    id: 'water_rocket',
    spin: 5,
    wobble: 0,
    wobbleHz: 0,
    bit: 'drop',
    bits: [0xeafaff, 0x9ad8f5, 0xff9cc2],
    gravity: 500,
    trail: { everyPx: 16, size: 0.3, lifeS: 0.3, keep: 0.05, stray: 55 },
    burst: { count: 10, speed: 340, up: 120, towardEye: 320, size: 0.2, lifeS: 0.38 },
  }),
  slime_blob: spec({
    id: 'slime_blob',
    spin: 0.6,
    wobble: 0.12,
    wobbleHz: 3.2,
    bit: 'drop',
    bits: [0x86d63c, 0x5fb32a, 0xc2f07c],
    gravity: 1100,
    trail: { everyPx: 32, size: 0.28, lifeS: 0.42, keep: 0.3, stray: 24 },
    burst: { count: 14, speed: 300, up: 210, towardEye: 300, size: 0.22, lifeS: 0.5 },
  }),
  snow_balloon: spec({
    id: 'snow_balloon',
    spin: 1.4,
    wobble: 0.05,
    wobbleHz: 3,
    bit: 'chip',
    bits: [0xdff3fb, 0xffffff, 0x7cc2e4],
    gravity: 1000,
    trail: { everyPx: 37, size: 0.15, lifeS: 0.42, keep: 0.1, stray: 50 },
    burst: { count: 18, speed: 380, up: 220, towardEye: 420, size: 0.14, lifeS: 0.5 },
  }),
  jelly: spec({
    id: 'jelly',
    spin: 0,
    wobble: 0.16,
    wobbleHz: 4,
    bit: 'drop',
    bits: [0x6fcf9f, 0xaeeac2, 0x3f9f78],
    gravity: 900,
    trail: { everyPx: 40, size: 0.21, lifeS: 0.34, keep: 0.2, stray: 30 },
    burst: { count: 11, speed: 320, up: 180, towardEye: 320, size: 0.19, lifeS: 0.42 },
  }),
  paper_dart: spec({
    id: 'paper_dart',
    spin: 0,
    wobble: 0,
    wobbleHz: 0,
    bit: 'scrap',
    bits: [0xfbf8ec, 0xffffff, 0xa9cfe6],
    gravity: 260,
    trail: { everyPx: 56, size: 0.23, lifeS: 0.42, keep: 0.08, stray: 46 },
    burst: { count: 12, speed: 300, up: 140, towardEye: 260, size: 0.21, lifeS: 0.55 },
  }),
  water_planet: spec({
    id: 'water_planet',
    spin: 2.2,
    wobble: 0.04,
    wobbleHz: 4,
    bit: 'drop',
    bits: [0x4db3e5, 0xeafaff, 0x9ad8f5],
    gravity: 800,
    trail: { everyPx: 21, size: 0.23, lifeS: 0.36, keep: 0.1, stray: 80 },
    burst: { count: 20, speed: 430, up: 140, towardEye: 420, size: 0.19, lifeS: 0.46 },
  }),
};

/** What each archetype throws. The later payloads borrow the nearest of the first eight, as their painted shapes do. */
export const PROJECTILE_BY_LAUNCHER: Readonly<Record<LauncherId, ProjectileId>> = {
  bomb: 'shark_balloon',
  rapid: 'bubble',
  triple: 'water_rocket',
  puddle: 'slime_blob',
  lobber: 'snow_balloon',
  bouncer: 'jelly',
  piercer: 'paper_dart',
  wide: 'water_planet',
  volley: 'shark_balloon',
  cluster: 'water_planet',
  roller: 'jelly',
  mega: 'snow_balloon',
  seeker: 'paper_dart',
  geyser: 'shark_balloon',
  sticky: 'slime_blob',
  boomerang: 'water_rocket',
  macaron: 'shark_balloon',
  rain: 'slime_blob',
  pinball: 'bubble',
  wave: 'water_planet',
  bola: 'jelly',
  freeze: 'snow_balloon',
  vortex: 'snow_balloon',
};
