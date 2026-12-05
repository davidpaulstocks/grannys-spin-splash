/**
 * What a shot looks like where it lands, per projectile style: the shared
 * splash (tinted to the gun) plus one small extra burst that fits the
 * projectile: bubbles pop, slime splats and drips, the shark bites, ice
 * bursts into a frosty star, lightning flashes, fire throws embers, rainbow
 * throws colour, the trident whirls, the laser rings and the MEGA CANNON
 * shakes the whole screen's worth of water. The extra runs only when the
 * splash itself was not throttled, so a fast gun costs no more than before.
 */

import type Phaser from 'phaser';

import { COLOUR } from '../../../utils/colour';
import { DURATION, EASE } from '../../../utils/tween';
import type { GunDef } from '../../gun/gun.types';
import { impactPoolFor, type PieceShape } from '../impactPool';
import { spawnSplash } from '../splashVFX';
import { EXTRAS, type Shape } from './impactStyles.data';
import { kitShot } from './kit/kitShots.data';

/** Where each style's rainbow of colours lands (the five palette colours). */
const RAINBOW_TONES = [
  COLOUR.grannyPink,
  COLOUR.heatOrange,
  COLOUR.sunnyGold,
  COLOUR.mintGreen,
  COLOUR.waterBlue,
] as const;
/** The Macaron Blaster's crumbs: the colours of its macarons, with gold. */
const MACARON_TONES = [
  COLOUR.grannyPink,
  COLOUR.sunnyGold,
  COLOUR.mintGreen,
  COLOUR.waterBlue,
  COLOUR.heatOrange,
  COLOUR.sunnyGold,
] as const;
const MEGA_RING_GROWTH = 5;
const SHARK_TOOTH_END_SCALE = 0.3;

function tone(gun: GunDef, which: 'main' | 'accent' | 'white', i: number): number {
  if (gun.projectile === 'rainbow' || gun.projectile === 'starpony')
    return RAINBOW_TONES[i % RAINBOW_TONES.length] as number;
  if (gun.projectile === 'macarons') return MACARON_TONES[i % MACARON_TONES.length] as number;
  const palette = kitShot(gun.projectile)?.palette;
  if (palette && which === 'main') return palette[i % palette.length] as number;
  if (which === 'main') return gun.particleColour;
  if (which === 'accent') return gun.accentColour;
  return COLOUR.cloud;
}

/** The pool's piece shape for an extra's shape. */
const PIECE_SHAPE: Readonly<Record<Shape, PieceShape>> = {
  circle: 'circle',
  ring: 'ring',
  spark: 'rect',
  triangle: 'triangle',
  star: 'star',
};
const RING_STROKE = 2.5;
const SPARK_THICKNESS = 2.5;
const PIECE_ALPHA = 0.95;
const FLASH_ALPHA = 0.45;
const FLASH_GROWTH = 1.6;
const RING_PIECE_GROWTH = 2.2;
const PIECE_END_SCALE = 0.4;

/** Plays the landing of a shot from `gun` at (x, y); a `depth` above 0 lifts it over an overlay (the gun reveal). */
export function spawnImpact(
  scene: Phaser.Scene,
  x: number,
  y: number,
  gun: GunDef,
  depth = 0,
): void {
  const splashed = spawnSplash(scene, x, y, gun.particleColour, depth);
  const extra = EXTRAS[gun.projectile];
  if (!splashed || !extra) return;
  const duration = DURATION.stateChange * (extra.slow ?? 1);
  const pool = impactPoolFor(scene);

  if (extra.flash) {
    pool.play({
      kind: 'hit',
      shape: 'circle',
      size: extra.flash,
      x,
      y,
      colour: tone(gun, extra.tones[0] as 'main', 0),
      alpha: FLASH_ALPHA,
      depth,
      to: {
        scale:
          gun.projectile === 'mega' || gun.projectile === 'macarons'
            ? MEGA_RING_GROWTH
            : FLASH_GROWTH,
      },
      duration,
      ease: EASE.standardOut,
    });
  }
  for (let i = 0; i < extra.count; i++) {
    const angle = (i / extra.count) * Math.PI * 2 + Math.random() * 0.5;
    const colour = tone(gun, extra.tones[i % extra.tones.length] as 'main', i);
    const reach = extra.distance * (0.7 + Math.random() * 0.5);
    // The shark's bite: teeth start out wide and close in on the point of impact.
    const inward = extra.shape === 'triangle';
    const turns = extra.shape === 'spark' || extra.shape === 'star';
    const played = pool.play({
      kind: 'hit',
      shape: PIECE_SHAPE[extra.shape],
      size: extra.size,
      thickness: extra.shape === 'ring' ? RING_STROKE : SPARK_THICKNESS,
      x: inward ? x + Math.cos(angle) * reach : x,
      y: inward ? y + Math.sin(angle) * reach : y,
      colour,
      alpha: PIECE_ALPHA,
      depth,
      rotation: inward ? angle - Math.PI / 2 : turns ? angle : 0,
      to: {
        x: inward ? x : x + Math.cos(angle) * reach,
        y: (inward ? y : y + Math.sin(angle) * reach) + extra.drift,
        scale: inward
          ? SHARK_TOOTH_END_SCALE
          : extra.shape === 'ring'
            ? RING_PIECE_GROWTH
            : PIECE_END_SCALE,
      },
      duration,
      ease: EASE.standardOut,
    });
    if (!played) break;
  }
}
