/**
 * A spinner's blades and glow as baked pictures (utils/bake.ts). Each is
 * drawn once per look (its style, size, colours and state) the first time a
 * spinner needs it, and shared by every spinner that looks the same; a
 * change of state is then a change of picture, not a redraw. The textures
 * of one wall are dropped when the next wall is built.
 */

import type Phaser from 'phaser';

import { addBaked, bakeGraphics } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { drawSpinnerBlades, drawSpinnerGlow } from './spinnerRenderers';
import type { SpinnerDef, SpinnerState } from './spinner.types';

/** How far past its radius a spinner's blades may reach (cog teeth, sparkles), as a share of the radius and a margin. */
const BLADE_REACH = 1.3;
const BLADE_MARGIN = 10;
/** The glow and its shadow reach further: the widest glow ring, a mount board, the shadow's offset. */
const GLOW_REACH = 1.5;
const GLOW_MARGIN = 40;

/** The pale backing disc behind a spinner with no mount board, so a stopped one still reads as a target on a busy wall. */
export const MOUNT_RADIUS_FACTOR = 1.16;
const MOUNT_FILL_ALPHA = 0.42;
const MOUNT_RING_PX = 3;
const MOUNT_RING_ALPHA = 0.45;
/** The Heat Orange ring round an instrument about to drop out of full speed. */
const WARN_RING_GAP_PX = 6;
const WARN_RING_PX = 5;

/** Textures baked for the wall on stage, so the next wall can drop them. */
const live = new Set<string>();

/** Drops the last wall's spinner pictures. Call before building a wall. */
export function resetSpinnerArt(scene: Phaser.Scene): void {
  for (const key of live) if (scene.textures.exists(key)) scene.textures.remove(key);
  live.clear();
}

/** Everything about a def that changes how it is drawn. */
function look(def: SpinnerDef): string {
  return [
    def.style,
    def.type,
    def.r.toFixed(1),
    def.blades,
    def.colors.join(','),
    def.sparkle ? 's' : '',
    def.mount ?? '',
  ].join('|');
}

/** Puts the pictures for `def` in `state` on the spinner's blade and glow images. */
export function applySpinnerArt(
  scene: Phaser.Scene,
  blade: Phaser.GameObjects.Image,
  glow: Phaser.GameObjects.Image,
  def: SpinnerDef,
  state: SpinnerState,
): void {
  const bladeKey = `spin-blade|${look(def)}|${state}`;
  const glowKey = `spin-glow|${look(def)}|${state}`;
  bakeGraphics(scene, bladeKey, def.r * BLADE_REACH + BLADE_MARGIN, (g) =>
    drawSpinnerBlades(g, def, state),
  );
  bakeGraphics(scene, glowKey, def.r * GLOW_REACH + GLOW_MARGIN, (g) => {
    if (!def.mount) {
      g.fillStyle(COLOUR.cloud, MOUNT_FILL_ALPHA);
      g.fillCircle(0, 0, def.r * MOUNT_RADIUS_FACTOR);
      g.lineStyle(MOUNT_RING_PX, COLOUR.ink, MOUNT_RING_ALPHA);
      g.strokeCircle(0, 0, def.r * MOUNT_RADIUS_FACTOR);
    }
    drawSpinnerGlow(g, def, state);
  });
  live.add(bladeKey).add(glowKey);
  blade.setTexture(bladeKey);
  glow.setTexture(glowKey);
}

/** The white flash a spinner gives on a note or a squirt, and its drop-out warning ring: one picture each per size. */
export function spinnerExtras(
  scene: Phaser.Scene,
  def: SpinnerDef,
): { readonly flash: Phaser.GameObjects.Image; readonly warn: Phaser.GameObjects.Image } {
  const size = def.r.toFixed(1);
  const flashKey = `spin-flash|${size}`;
  const warnKey = `spin-warn|${size}`;
  const warnRadius = def.r * MOUNT_RADIUS_FACTOR + WARN_RING_GAP_PX;
  bakeGraphics(scene, flashKey, def.r + 2, (g) => {
    g.fillStyle(0xffffff, 1);
    g.fillCircle(0, 0, def.r);
  });
  bakeGraphics(scene, warnKey, warnRadius + WARN_RING_PX, (g) => {
    g.lineStyle(WARN_RING_PX, COLOUR.heatOrange, 1);
    g.strokeCircle(0, 0, warnRadius);
  });
  live.add(flashKey).add(warnKey);
  return { flash: addBaked(scene, flashKey), warn: addBaked(scene, warnKey) };
}
