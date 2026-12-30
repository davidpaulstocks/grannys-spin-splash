/** The goal bar's baked pictures: made once per scene, never traced per frame. */

import type Phaser from 'phaser';

import { bakeGraphicsRect, bakeGraphics } from '../../../utils/bake';
import { glassOn } from '../../../ui/glass/glassOn';
import { COLOUR, shade } from '../../../utils/colour';
import { GOALBAR as G } from './goalbar.data';
import { glassBar, glassParts } from './goalbarGlass';

export const GB_KEYS = {
  star: 'gb_star',
  lockShut: 'gb_lock_shut',
  lockOpen: 'gb_lock_open',
  disc: 'gb_disc',
  bars: 'gb_bars',
} as const;

/** Rounded bar pictures (a dark track and a gold fill) of this size; keyed by size so a resize bakes its own. */
export function barKeys(w: number, h: number): { back: string; fill: string } {
  return { back: `gb_back_${w}_${h}`, fill: `gb_fill_${w}_${h}` };
}

export function bakeBar(scene: Phaser.Scene, w: number, h: number): void {
  const k = barKeys(w, h);
  if (glassOn()) return glassBar(scene, k, w, h);
  const r = h / 2;
  bakeGraphicsRect(scene, k.back, w / 2 + 4, h / 2 + 4, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6, r + 3);
    g.fillStyle(0x3a3d5c, 1).fillRoundedRect(-w / 2, -h / 2, w, h, r);
  });
  bakeGraphicsRect(scene, k.fill, w / 2, h / 2, (g) => {
    g.fillStyle(COLOUR.sunnyGold, 1).fillRoundedRect(-w / 2, -h / 2, w, h, r);
    g.fillStyle(shade(COLOUR.sunnyGold, 1.25), 0.9).fillRoundedRect(
      -w / 2 + 4,
      -h / 2 + 3,
      w - 8,
      h * 0.32,
      r * 0.5,
    );
  });
}

/** The star piece, the padlock (shut and open) and the face's cage (a cloud disc and a row of bars). */
export function bakeParts(scene: Phaser.Scene, lockPx: number, faceD: number): void {
  bakeGraphics(scene, GB_KEYS.star, 22, (g) => {
    const pts: Phaser.Types.Math.Vector2Like[] = [];
    for (let i = 0; i < 10; i++) {
      const a = (-90 + i * 36) * (Math.PI / 180);
      const r = i % 2 === 0 ? 18 : 8;
      pts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
    }
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, 0);
    g.lineStyle(5, COLOUR.ink, 1).strokePoints(pts, true, true);
    g.fillStyle(0xffffff, 1).fillPoints(pts, true, true);
  });
  if (glassOn()) return glassParts(scene, GB_KEYS, lockPx, faceD);
  const half = lockPx / 2 + 4;
  for (const open of [false, true])
    bakeGraphicsRect(scene, open ? GB_KEYS.lockOpen : GB_KEYS.lockShut, half, half, (g) => {
      const u = lockPx / 40;
      g.lineStyle(7 * u, COLOUR.ink, 1);
      g.beginPath();
      if (open) g.arc(-8 * u, -4 * u, 9 * u, Math.PI, 0, false);
      else g.arc(0, -4 * u, 9 * u, Math.PI, 0, false);
      g.strokePath();
      g.lineStyle(3.5 * u, 0xd9dde8, 1);
      g.beginPath();
      if (open) g.arc(-8 * u, -4 * u, 9 * u, Math.PI, 0, false);
      else g.arc(0, -4 * u, 9 * u, Math.PI, 0, false);
      g.strokePath();
      g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-14 * u, -4 * u, 28 * u, 22 * u, 5 * u);
      g.fillStyle(COLOUR.sunnyGold, 1).fillRoundedRect(
        -11.5 * u,
        -1.5 * u,
        23 * u,
        17 * u,
        3.5 * u,
      );
      g.fillStyle(COLOUR.ink, 1)
        .fillCircle(0, 6 * u, 2.6 * u)
        .fillRect(-1.2 * u, 6 * u, 2.4 * u, 6 * u);
    });
  const fh = faceD / 2 + G.outline;
  bakeGraphics(scene, GB_KEYS.disc, fh, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, faceD / 2 + G.outline);
    g.fillStyle(0xeae6f2, 1).fillCircle(0, 0, faceD / 2);
  });
  bakeGraphics(scene, GB_KEYS.bars, fh, (g) => {
    g.lineStyle(4, COLOUR.ink, 1);
    for (let i = -2; i <= 2; i++) {
      const x = (i * faceD) / 6;
      const y = Math.sqrt(Math.max(0, (faceD / 2) ** 2 - x * x));
      g.lineBetween(x, -y, x, y);
    }
    g.lineStyle(G.outline, COLOUR.ink, 1).strokeCircle(0, 0, faceD / 2);
  });
}
