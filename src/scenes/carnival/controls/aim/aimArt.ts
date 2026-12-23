/**
 * The aim's baked pictures, one visual language: thin Cloud lines on a dark Ink outline (tinted in
 * use), baked at `aimDensity` and shown at their own size. A ring of any radius is drawn from the
 * nearest baked size (`ringBucket`), baked the first time it is wanted, so a picture is never
 * stretched up into a blur: the old landing ring was one 19 px picture scaled up to eight times.
 */

import type Phaser from 'phaser';

import { LOW_POWER, RENDER_SCALE } from '../../../../config';
import { BAKED_SCALE, bakeGraphics, bakeGraphicsAt } from '../../../../utils/bake';
import { COLOUR } from '../../../../utils/colour';
import { AIM_LOOK } from './aimLook.data';
import { aimDensity, ringBucket } from './aimLookRules';

/** A picture to show: its texture and the scale that makes it measure what was asked. */
export interface AimPic {
  readonly key: string;
  readonly scale: number;
}

const L = AIM_LOOK;
const WHITE = 0xffffff;
export const AIM_DOT = 'aim-dot';
export const AIM_GLOW = 'aim-glow';
export const AIM_CAP = 'aim-cap';

/** Bakes `draw` at the aim's density for a picture reaching `half` px each way; returns the scale to show it at. */
function bake(
  scene: Phaser.Scene,
  key: string,
  half: number,
  draw: (g: Phaser.GameObjects.Graphics) => void,
): number {
  const d = aimDensity(RENDER_SCALE, LOW_POWER, half);
  bakeGraphicsAt(scene, key, half, half, d, draw);
  return 1 / d;
}

/** Both strokes of a line: the Ink outline under, then the white line. */
function twoStrokes(g: Phaser.GameObjects.Graphics, path: (w: number) => void): void {
  g.lineStyle(L.lineInk, COLOUR.ink, 0.9);
  path(L.lineInk);
  g.lineStyle(L.lineWhite, WHITE, 1);
  path(L.lineWhite);
}

/** The landing reticle of radius `r`: a thin ring with four short ticks across it at the compass points. */
export function reticlePic(scene: Phaser.Scene, r: number): AimPic {
  const b = ringBucket(r);
  const key = `aim-ret-${b}`;
  const s = bake(scene, key, b + L.tickPx + 4, (g) => {
    twoStrokes(g, () => g.strokeCircle(0, 0, b));
    const tick = (w: number, c: number, a: number, pad: number): void => {
      g.fillStyle(c, a);
      const inner = b - L.tickPx - pad;
      const len = L.tickPx + 3 + pad * 2;
      g.fillRoundedRect(-w / 2, -b - 3 - pad, w, len, w / 2);
      g.fillRoundedRect(-w / 2, inner, w, len, w / 2);
      g.fillRoundedRect(-b - 3 - pad, -w / 2, len, w, w / 2);
      g.fillRoundedRect(inner, -w / 2, len, w, w / 2);
    };
    tick(L.lineInk, COLOUR.ink, 0.9, 1.2);
    tick(L.lineWhite, WHITE, 1, 0);
  });
  return { key, scale: (s * r) / b };
}

/** A thin dashed circle of radius `r` with `dashes` dashes (the splash zone, the lock's inner ring). */
export function dashedPic(scene: Phaser.Scene, r: number, dashes: number): AimPic {
  const b = ringBucket(r);
  const key = `aim-dash-${dashes}-${b}`;
  const s = bake(scene, key, b + 4, (g) => {
    const step = (Math.PI * 2) / dashes;
    twoStrokes(g, () => {
      for (let i = 0; i < dashes; i++)
        g.beginPath()
          .arc(0, 0, b, i * step, i * step + step * 0.55)
          .strokePath();
    });
  });
  return { key, scale: (s * r) / b };
}

/** A bead of the arc, radius `r` (one of `AIM_LOOK.beadSizes`). */
export function beadPic(scene: Phaser.Scene, r: number): AimPic {
  const key = `aim-bead-${r}`;
  const s = bake(scene, key, r + 2, (g) => {
    g.fillStyle(COLOUR.ink, 0.85).fillCircle(0, 0, r + L.beadInk * 0.5);
    g.fillStyle(WHITE, 1).fillCircle(0, 0, r - L.beadInk * 0.5);
  });
  return { key, scale: s };
}

/** The pictures every aim shares: the centre dot, the soft glow and the capsule the gauge is drawn from. Returns their scales. */
export function bakeAimBasics(scene: Phaser.Scene): { dot: number; cap: number } {
  const dot = bake(scene, AIM_DOT, L.dotPx + 3, (g) => {
    g.fillStyle(COLOUR.ink, 0.9).fillCircle(0, 0, L.dotPx + 1.3);
    g.fillStyle(WHITE, 1).fillCircle(0, 0, L.dotPx);
  });
  const half = L.gaugeTickLong / 2 + 3;
  const cap = bake(scene, AIM_CAP, half, (g) => {
    const t = L.gaugeTickThick;
    const len = L.gaugeTickLong;
    g.fillStyle(COLOUR.ink, 0.85).fillRoundedRect(
      -len / 2 - 1.2,
      -t / 2 - 1.2,
      len + 2.4,
      t + 2.4,
      t / 2 + 1.2,
    );
    g.fillStyle(WHITE, 1).fillRoundedRect(-len / 2, -t / 2, len, t, t / 2);
  });
  // The glow is soft by design: baked at the canvas's density and scaled freely.
  bakeGraphics(scene, AIM_GLOW, L.glowPx, (g) => {
    for (let i = 8; i >= 1; i--) g.fillStyle(WHITE, 0.1).fillCircle(0, 0, (L.glowPx * i) / 8);
  });
  return { dot, cap };
}

/** The scale that shows the glow `r` px across from its centre. */
export function glowScale(r: number): number {
  return (BAKED_SCALE * r) / L.glowPx;
}
