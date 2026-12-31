/**
 * The boss's guard drawn as a classic heater shield (`SHIELD_CLEAR`; owner, 2026-12-25: the old wide
 * oval was "a weird shape"): an ink outline, a bevelled gold rim with rivets, a field split Water Blue
 * and deep blue, a gold star and a gloss streak. Baked once (no download), centred on the collision
 * oval of the plate it stands for, so where it is drawn is where it blocks.
 */

import type Phaser from 'phaser';

import { bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';

export const SHIELD_ART = { key: 'skill-guard-shield' } as const;

/** The baked shield's half-width and half-height, logical px (the art is scaled to each plate). */
export const SHIELD_HW = 90;
export const SHIELD_HH = 104;

export interface Pt {
  x: number;
  y: number;
}

/** Bites a piece out of an outline that lies `inset` px inside the shield's edge. */
export type Bite = (pts: Pt[], inset: number) => Pt[];

/** The right half of a heater shield, top centre to the bottom point, normalised to [-1, 1]. */
function rightHalf(): Pt[] {
  const pts: Pt[] = [];
  const top = (x: number): number => -0.92 + 0.1 * x * x;
  for (let i = 0; i <= 6; i++) {
    const x = (i / 6) * 0.78;
    pts.push({ x, y: top(x) });
  }
  // The rounded top corner.
  const cx = 0.78;
  const cy = -0.6;
  const r = 0.22;
  const a0 = Math.atan2(top(cx) - cy, 0);
  for (let i = 1; i <= 6; i++) {
    const a = a0 + ((0 - a0) * i) / 6;
    pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
  }
  // The side, a touch inward toward the bottom.
  pts.push({ x: 0.99, y: -0.2 }, { x: 0.97, y: 0.08 });
  // The bottom, a curve to the point.
  for (let i = 1; i <= 10; i++) {
    const t = i / 10;
    const u = 1 - t;
    pts.push({
      x: u * u * 0.97 + 2 * u * t * 0.86 + t * t * 0,
      y: u * u * 0.08 + 2 * u * t * 0.74 + t * t * 1,
    });
  }
  return pts;
}

const HALF = rightHalf();

/** The whole outline at half-size (hw, hh), shifted by (ox, oy). */
export function shieldOutline(hw: number, hh: number, ox = 0, oy = 0): Pt[] {
  const right = HALF.map((p) => ({ x: ox + p.x * hw, y: oy + p.y * hh }));
  const left = HALF.slice(1, -1)
    .reverse()
    .map((p) => ({ x: ox - p.x * hw, y: oy + p.y * hh }));
  return [...right, ...left];
}

/** The right half only (the darker side of the field). */
function rightField(hw: number, hh: number): Pt[] {
  return [...HALF.map((p) => ({ x: p.x * hw, y: p.y * hh })), { x: 0, y: 0 }];
}

function star(r: number, inner: number, cx = 0, cy = 0): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * inner;
    pts.push({ x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr });
  }
  return pts;
}

/** Where the rivets sit on the rim, as normalised points of the outline (pulled in onto the rim). */
const RIVETS: readonly Pt[] = [
  { x: 0, y: -0.86 },
  { x: 0.66, y: -0.74 },
  { x: -0.66, y: -0.74 },
  { x: 0.86, y: -0.2 },
  { x: -0.86, y: -0.2 },
  { x: 0.72, y: 0.4 },
  { x: -0.72, y: 0.4 },
  { x: 0, y: 0.86 },
];

/** Draws the shield round (0, 0); with `bite`, a piece of it is missing. */
export function drawShield(
  g: Phaser.GameObjects.Graphics,
  bite: Bite = (pts) => pts,
  gone: (x: number, y: number) => boolean = () => false,
): void {
  const W = SHIELD_HW;
  const H = SHIELD_HH;
  const gold = COLOUR.sunnyGold;
  const blue = shade(COLOUR.waterBlue, 0.95);
  const deep = shade(COLOUR.waterBlue, 0.66);
  const face = (inset: number, down = inset, ox = 0, oy = 0): Pt[] =>
    bite(shieldOutline(W - inset, H - down, ox, oy), inset);
  g.fillStyle(COLOUR.ink, 0.28).fillPoints(face(0, 0, 5, 8), true);
  g.fillStyle(COLOUR.ink, 1).fillPoints(face(0), true);
  // The bevelled gold rim: dark under, bright over, lit from the upper left.
  g.fillStyle(shade(gold, 0.62), 1).fillPoints(face(6, 6, 1.5, 2), true);
  g.fillStyle(gold, 1).fillPoints(face(9, 9, -1, -1.5), true);
  g.fillStyle(shade(gold, 1.12), 1).fillPoints(face(13, 13, -2, -3), true);
  g.fillStyle(gold, 1).fillPoints(face(14), true);
  g.fillStyle(COLOUR.ink, 1).fillPoints(face(20), true);
  // The field: split light and deep, a quiet inner shade along its lower edge.
  g.fillStyle(blue, 1).fillPoints(face(24), true);
  g.fillStyle(deep, 1).fillPoints(bite(rightField(W - 24, H - 24), 24), true);
  g.fillStyle(COLOUR.ink, 0.14).fillPoints(face(30, 38, 4, 10), true);
  g.fillStyle(blue, 1).fillPoints(face(34, 40, -6, -8), true);
  g.fillStyle(deep, 1).fillPoints(
    bite(
      rightField(W - 34, H - 40).map((p) => ({ x: p.x - 6, y: p.y - 8 })),
      34,
    ),
    true,
  );
  // A gloss streak across the upper left.
  g.fillStyle(COLOUR.cloud, 0.55).fillPoints(
    [
      { x: -W * 0.62, y: -H * 0.5 },
      { x: -W * 0.3, y: -H * 0.66 },
      { x: -W * 0.18, y: -H * 0.58 },
      { x: -W * 0.52, y: -H * 0.18 },
    ],
    true,
  );
  // Rivets on the rim.
  for (const r of RIVETS) {
    const x = r.x * (W - 10);
    const y = r.y * (H - 10);
    if (gone(x, y)) continue;
    g.fillStyle(COLOUR.ink, 1).fillCircle(x, y, 5.5);
    g.fillStyle(shade(gold, 0.85), 1).fillCircle(x, y, 3.8);
    g.fillStyle(COLOUR.cloud, 0.9).fillCircle(x - 1.3, y - 1.3, 1.4);
  }
  // The gold star a little above the middle, on an ink outline.
  g.fillStyle(COLOUR.ink, 1).fillPoints(star(36, 0.46, 0, -10), true);
  g.fillStyle(shade(gold, 0.78), 1).fillPoints(star(29, 0.46, 1.5, -8), true);
  g.fillStyle(gold, 1).fillPoints(star(28, 0.46, -1, -11), true);
  g.fillStyle(COLOUR.cloud, 0.85).fillCircle(-7, -20, 3.5);
}

/** Bakes the shield (idempotent). */
export function prepareShieldArt(scene: Phaser.Scene): void {
  bakeGraphicsRect(scene, SHIELD_ART.key, SHIELD_HW + 8, SHIELD_HH + 10, (g) => drawShield(g));
}
