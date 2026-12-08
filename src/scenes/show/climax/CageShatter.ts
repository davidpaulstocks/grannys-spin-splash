/**
 * The cage breaking into pieces: each of its two layers' pictures is cut into a grid of pieces
 * (cropped copies of the same picture, so nothing new is drawn), and each flies outward, tumbles
 * and falls away as a particle. A phone gets a coarser grid.
 */

import type Phaser from 'phaser';

import type { CageShatterInfo } from '../ShowCage';
import { SHATTER } from './climax.data';
import type { ClimaxParticles } from './ClimaxParticles';
import { fragmentFlights } from './climaxRules';

/** How many pieces a layer is cut into on a phone, across and down. */
const LOW_POWER_GRID = { cols: 2, rows: 2 } as const;

/** Breaks the cage described by `info` into pieces flying out of it; returns how many. */
export function shatterCage(
  scene: Phaser.Scene,
  particles: ClimaxParticles,
  info: CageShatterInfo,
  lowPower: boolean,
): number {
  const { cols, rows } = lowPower ? LOW_POWER_GRID : SHATTER;
  const box = info.box;
  let made = 0;
  for (const key of info.layers) {
    if (!scene.textures.exists(key)) continue;
    const source = scene.textures.get(key).getSourceImage();
    const cw = source.width / cols;
    const ch = source.height / rows;
    for (const f of fragmentFlights(cols, rows)) {
      const image = scene.add
        .image(
          box.x + ((f.col + 0.5) / cols - 0.5) * box.width,
          box.footY - (1 - (f.row + 0.5) / rows) * box.height,
          key,
        )
        .setOrigin((f.col + 0.5) / cols, (f.row + 0.5) / rows)
        .setDisplaySize(box.width, box.height)
        .setCrop(f.col * cw, f.row * ch, cw, ch);
      particles.emit({
        texture: key,
        image,
        x: image.x,
        y: image.y,
        vx: f.vx,
        vy: f.vy,
        gravity: SHATTER.gravity,
        spin: f.spin,
        lifeMs: SHATTER.lifeMs,
        alpha0: 1,
        alpha1: 0,
      });
      made += 1;
    }
  }
  return made;
}
