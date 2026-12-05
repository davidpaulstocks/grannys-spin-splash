/**
 * The extra burst each projectile style throws where it lands, as data: the shape and number of
 * pieces, how far they fly, and which of the gun's colours they take. impacts.ts plays them.
 */

import type { ProjectileStyle } from '../../gun/gun.types';
import type { KitShot } from './kit/kit.types';
import { KIT_SHOTS } from './kit/kitShots.data';

export type Shape = 'circle' | 'ring' | 'spark' | 'triangle' | 'star';

export interface ImpactExtra {
  readonly shape: Shape;
  readonly count: number;
  readonly distance: number;
  readonly size: number;
  /** Pixels the pieces drift down (positive) or rise (negative) as they fly. */
  readonly drift: number;
  /** Colours of the pieces, taken from the gun: 'main', 'accent' or 'white'. */
  readonly tones: readonly ('main' | 'accent' | 'white')[];
  /** A big soft flash under the burst. */
  readonly flash?: number;
  /** How long it lasts, as a multiple of the shared splash's time. */
  readonly slow?: number;
}

/** A themed gun's landing: its row names the pieces; rings and circles are few and big, sparks and stars many. */
const KIT_EXTRAS = Object.fromEntries(
  Object.entries(KIT_SHOTS).map(([style, shot]) => {
    const row: KitShot = shot;
    const few = row.impact === 'ring' || row.impact === 'circle';
    const extra: ImpactExtra = {
      shape: row.impact,
      count: few ? 6 : 9,
      distance: few ? 26 : 36,
      size: few ? 8 : 11,
      drift: row.impact === 'circle' ? 16 : 0,
      tones: ['main', 'accent', 'white'],
      ...(row.flash ? { flash: row.flash, slow: 1.4 } : {}),
    };
    return [style, extra];
  }),
);

export const EXTRAS: Readonly<Partial<Record<ProjectileStyle, ImpactExtra>>> = {
  bubbles: { shape: 'ring', count: 6, distance: 26, size: 6, drift: -8, tones: ['white', 'main'] },
  slime: {
    shape: 'circle',
    count: 5,
    distance: 14,
    size: 7,
    drift: 34,
    tones: ['main', 'accent'],
    flash: 20,
    slow: 2.2,
  },
  shark: { shape: 'triangle', count: 7, distance: 22, size: 7, drift: 0, tones: ['white'] },
  ice: { shape: 'spark', count: 8, distance: 34, size: 12, drift: 0, tones: ['white', 'main'] },
  lightning: {
    shape: 'spark',
    count: 7,
    distance: 32,
    size: 14,
    drift: 0,
    tones: ['main', 'white'],
    flash: 26,
  },
  flame: {
    shape: 'circle',
    count: 5,
    distance: 16,
    size: 4,
    drift: -34,
    tones: ['main', 'accent'],
  },
  dragon: {
    shape: 'circle',
    count: 9,
    distance: 26,
    size: 6,
    drift: -44,
    tones: ['main', 'accent', 'white'],
    flash: 30,
    slow: 1.6,
  },
  rainbow: {
    shape: 'circle',
    count: 6,
    distance: 26,
    size: 5,
    drift: 20,
    tones: ['main', 'accent'],
  },
  trident: {
    shape: 'ring',
    count: 3,
    distance: 6,
    size: 10,
    drift: 0,
    tones: ['accent', 'main'],
    slow: 1.8,
  },
  laser: {
    shape: 'star',
    count: 5,
    distance: 26,
    size: 6,
    drift: 0,
    tones: ['main', 'accent', 'white'],
    flash: 18,
  },
  lava: {
    shape: 'circle',
    count: 8,
    distance: 22,
    size: 9,
    drift: 42,
    tones: ['main', 'accent', 'main'],
    flash: 36,
    slow: 2.1,
  },
  glitter: {
    shape: 'star',
    count: 10,
    distance: 34,
    size: 6,
    drift: 8,
    tones: ['main', 'accent', 'white'],
    flash: 16,
  },
  kraken: {
    shape: 'circle',
    count: 6,
    distance: 18,
    size: 9,
    drift: 30,
    tones: ['main', 'accent'],
    flash: 40,
    slow: 2.4,
  },
  starpony: {
    shape: 'star',
    count: 8,
    distance: 32,
    size: 8,
    drift: 6,
    tones: ['accent', 'main', 'white'],
    flash: 14,
  },
  vortex: {
    shape: 'ring',
    count: 4,
    distance: 8,
    size: 12,
    drift: 0,
    tones: ['accent', 'main'],
    flash: 30,
    slow: 1.8,
  },
  phoenix: {
    shape: 'spark',
    count: 12,
    distance: 44,
    size: 13,
    drift: -30,
    tones: ['main', 'accent', 'white'],
    flash: 38,
    slow: 1.7,
  },
  venom: {
    shape: 'circle',
    count: 6,
    distance: 18,
    size: 6,
    drift: 30,
    tones: ['main', 'accent'],
    flash: 18,
    slow: 1.8,
  },
  // The egg cracks: white shell pieces fly off a gold yolk.
  eggs: {
    shape: 'triangle',
    count: 7,
    distance: 26,
    size: 8,
    drift: 0,
    tones: ['white'],
    flash: 22,
  },
  pineapples: {
    shape: 'star',
    count: 6,
    distance: 30,
    size: 9,
    drift: 12,
    tones: ['main', 'accent'],
    flash: 22,
  },
  feathers: {
    shape: 'spark',
    count: 8,
    distance: 30,
    size: 12,
    drift: 18,
    tones: ['main', 'accent', 'white'],
    slow: 1.6,
  },
  suction: {
    shape: 'ring',
    count: 5,
    distance: 10,
    size: 11,
    drift: 0,
    tones: ['main', 'white', 'accent'],
    flash: 26,
    slow: 1.6,
  },
  crystals: {
    shape: 'spark',
    count: 10,
    distance: 38,
    size: 13,
    drift: 0,
    tones: ['main', 'accent', 'white'],
    flash: 30,
  },
  elastic: {
    shape: 'ring',
    count: 4,
    distance: 14,
    size: 13,
    drift: 0,
    tones: ['main', 'accent'],
    flash: 28,
    slow: 1.4,
  },
  // The macarons burst into crumbs and sparkles: the biggest landing on the ladder.
  macarons: {
    shape: 'star',
    count: 14,
    distance: 52,
    size: 11,
    drift: 14,
    tones: ['main', 'accent', 'white'],
    flash: 36,
    slow: 1.8,
  },
  mega: {
    shape: 'ring',
    count: 9,
    distance: 56,
    size: 10,
    drift: 18,
    tones: ['accent', 'main', 'white'],
    flash: 52,
    slow: 1.6,
  },
  ...KIT_EXTRAS,
};
