/**
 * Light and dark without steps: the soft glow, the dark round the screen, a missile's halo and the warm
 * frame of a villain's arrival were stacks of flat circles and boxes whose edges showed as rings and
 * stripes. The same strength at each distance, as one smooth gradient. Painted before the stacks are baked.
 */

import type Phaser from 'phaser';

import { COLOUR } from '../../../utils/colour';
import { paintTexture, type Ctx } from './paintKit';
import { PAINTED_STANDINS_ON } from './standins.data';

const STOPS = 14;

const css = (hex: number, a: number): string =>
  `rgba(${(hex >> 16) & 255},${(hex >> 8) & 255},${hex & 255},${Math.max(0, a).toFixed(4)})`;

/** Adds stops to a gradient so its strength at share t follows `at`. */
function ramp(g: CanvasGradient, hex: number, at: (t: number) => number): CanvasGradient {
  for (let i = 0; i <= STOPS; i++) g.addColorStop(i / STOPS, css(hex, at(i / STOPS)));
  return g;
}

function disc(c: Ctx, r: number, hex: number, at: (t: number) => number): void {
  c.fillStyle = ramp(c.createRadialGradient(0, 0, 0, 0, 0, r), hex, at);
  c.fillRect(-r, -r, r * 2, r * 2);
}

/** What `n` circles of alpha `a`, each a step smaller, came to at share t of the radius: easing out to nothing. */
const stacked =
  (a: number, n: number) =>
  (t: number): number =>
    (1 - (1 - a) ** (n * (1 - t))) * Math.min(1, (1 - t) * 4);

/** Paints the glow (radius `glowR`) and the dark round the screen (radius `vignetteR`). */
export function paintGlowAndVignette(
  scene: Phaser.Scene,
  glow: { key: string; r: number },
  vignette: { key: string; r: number },
): void {
  if (!PAINTED_STANDINS_ON) return;
  paintTexture(
    scene,
    glow.key,
    glow.r,
    glow.r,
    (c) => disc(c, glow.r, 0xffffff, stacked(0.09, 8)),
    0,
  );
  const v = vignette.r;
  paintTexture(
    scene,
    vignette.key,
    v,
    v,
    (c) => disc(c, v, COLOUR.ink, (t) => 0.76 * Math.max(0, (t - 0.4) / 0.6) ** 2.2),
    0,
  );
}

/** Paints a missile's halo: a glow with a soft brighter ring in it. */
export function paintAmmoHalo(scene: Phaser.Scene, key: string, r: number): void {
  if (!PAINTED_STANDINS_ON) return;
  const glow = stacked(0.1, 8);
  const lip = (t: number): number => 0.75 * Math.exp(-(((t - 0.72) / 0.055) ** 2));
  paintTexture(scene, key, r, r, (c) => disc(c, r, 0xffffff, (t) => glow(t) + lip(t)), 0);
}

/** Paints the warm frame: `edge` at the very rim, `colour` within, gone `deep` px in. */
export function paintHeat(
  scene: Phaser.Scene,
  key: string,
  size: { w: number; h: number; deep: number },
  colour: number,
  edge: number,
): void {
  if (!PAINTED_STANDINS_ON) return;
  const { w, h, deep } = size;
  const side = (c: Ctx, hex: number, d: number, much: number): void => {
    const at = (t: number): number => much * (1 - t) ** 2.4;
    for (const s of [-1, 1]) {
      c.fillStyle = ramp(c.createLinearGradient(s * w, 0, s * (w - d), 0), hex, at);
      c.fillRect(s > 0 ? w - d : -w, -h, d, h * 2);
      c.fillStyle = ramp(c.createLinearGradient(0, s * h, 0, s * (h - d)), hex, at);
      c.fillRect(-w, s > 0 ? h - d : -h, w * 2, d);
    }
  };
  paintTexture(
    scene,
    key,
    w,
    h,
    (c) => {
      side(c, colour, deep, 0.85);
      side(c, edge, deep * 0.35, 0.4);
    },
    0,
  );
}
