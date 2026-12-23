/**
 * The unlock moment's baked pictures (made once, drawn as images, white where they are tinted): a
 * smooth glow (the carnival's own glow shows its eight steps at this size), the ribbon's band baked
 * per width step, its row of tier pips per count, and the crown for the last tier.
 */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { TAG, WARM } from './unlock.data';

export const UNLOCK_ART = {
  glow: 'unlock_glow',
  band: (w: number) => `unlock_band_${w}`,
  pips: (n: number, crown: boolean) => `unlock_pips_${n}${crown ? 'c' : ''}`,
} as const;

/** Rings in the glow (more is smoother). */
const GLOW_STEPS = 28;
const GLOW_STEP_ALPHA = 0.045;

/** Bakes the glow (once). */
export function bakeUnlockGlow(scene: Phaser.Scene): void {
  const r = WARM.artRadius;
  bakeGraphics(scene, UNLOCK_ART.glow, r, (g) => {
    for (let i = GLOW_STEPS; i >= 1; i--)
      g.fillStyle(0xffffff, GLOW_STEP_ALPHA).fillCircle(0, 0, (r * i) / GLOW_STEPS);
  });
}

/** The band's width, rounded up to a baking step, px. */
export function bandWidth(w: number): number {
  return Math.ceil(w / TAG.bakeStepPx) * TAG.bakeStepPx;
}

/** Bakes the ribbon's band `w` wide (once per width step): white, with an ink rim, to be tinted. */
export function bakeBand(scene: Phaser.Scene, w: number): string {
  const key = UNLOCK_ART.band(w);
  const h = TAG.heightPx;
  const rim = TAG.rimPx;
  bakeGraphicsRect(scene, key, w / 2 + rim, h / 2 + rim, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(
      -w / 2 - rim,
      -h / 2 - rim,
      w + rim * 2,
      h + rim * 2,
      h / 2 + rim,
    );
    g.fillStyle(0xffffff, 1).fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    g.fillStyle(0xffffff, 0.35).fillRoundedRect(
      -w / 2 + h / 4,
      -h / 2 + rim,
      w - h / 2,
      h / 4,
      h / 8,
    );
  });
  return key;
}

/** The pip row's width for `n` pips, px. */
export function pipsWidth(n: number, crown: boolean): number {
  return crown ? TAG.crownPx : Math.max(1, n) * TAG.pipStepPx;
}

/** Bakes a row of `n` pips (Cloud with an ink rim), or the crown, once. */
export function bakePips(scene: Phaser.Scene, n: number, crown: boolean): string {
  const key = UNLOCK_ART.pips(n, crown);
  const w = pipsWidth(n, crown);
  const r = TAG.pipR;
  bakeGraphicsRect(scene, key, w / 2 + 4, TAG.crownPx / 2 + 4, (g) => {
    if (crown) {
      const c = TAG.crownPx / 2;
      const pts = [
        -c,
        c * 0.6,
        -c,
        -c * 0.5,
        -c * 0.4,
        0,
        0,
        -c,
        c * 0.4,
        0,
        c,
        -c * 0.5,
        c,
        c * 0.6,
      ];
      g.fillStyle(COLOUR.ink, 1).fillPoints(toPoints(pts, 1.18), true);
      g.fillStyle(COLOUR.sunnyGold, 1).fillPoints(toPoints(pts, 1), true);
      return;
    }
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + TAG.pipStepPx * (i + 0.5);
      g.fillStyle(COLOUR.ink, 1).fillCircle(x, 0, r + 3);
      g.fillStyle(COLOUR.cloud, 1).fillCircle(x, 0, r);
    }
  });
  return key;
}

function toPoints(flat: readonly number[], scale: number): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  for (let i = 0; i + 1 < flat.length; i += 2)
    out.push({ x: (flat[i] ?? 0) * scale, y: (flat[i + 1] ?? 0) * scale });
  return out;
}
