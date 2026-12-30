/** The clear look's pictures, painted once in code: a bevelled gold star, its orbit, the ring that calls the shot in, the bubble, and the mark on the ground. */

import type Phaser from 'phaser';

import { paintTexture, type Ctx, type Pt } from '../standins/paintKit';

export const CLEAR_ART = {
  star: 'bc_star',
  orbit: 'bc_orbit',
  ring: 'bc_ring',
  bubble: 'bc_bubble',
  mark: 'bc_mark',
  fill: 'bc_mark_fill',
} as const;

const STAR_R = 30;
/** A ring's radius in its picture, px: a picture shown `r / RING_R` times its own size is a ring of `r`. */
export const RING_R = 100;
export const BUBBLE_R = 190;
export const MARK_HALF = { w: 74, h: 34 } as const;
const MARK_R = 66;
const MARK_FLAT = 0.42;

function star(c: Ctx): void {
  const pts: Pt[] = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 === 0 ? STAR_R : STAR_R * 0.5;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
  const outline = (): void => {
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    c.closePath();
  };
  outline();
  c.strokeStyle = '#a85a06';
  c.lineWidth = 6;
  c.stroke();
  // Each point is folded down its middle: the face toward the light is pale, the other deep.
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % 10] ?? p;
    const [nx, ny] = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const lit = (-nx * 0.55 - ny * 0.85) / STAR_R + (i % 2 === 0 ? -0.16 : 0.2);
    const k = Math.min(1, Math.max(0, 0.5 + lit * 0.62));
    const mix = (a: number, b: number): number => Math.round(a + (b - a) * k);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(p[0], p[1]);
    c.lineTo(q[0], q[1]);
    c.closePath();
    c.fillStyle = c.strokeStyle = `rgb(${mix(232, 255)},${mix(138, 240)},${mix(18, 150)})`;
    c.lineWidth = 0.8;
    c.fill();
    c.stroke();
  });
  c.fillStyle = 'rgba(255,255,255,0.9)';
  c.beginPath();
  c.ellipse(-6, -10, 5, 2.6, -0.9, 0, Math.PI * 2);
  c.fill();
}

/** The path the stars run on: a thin line of light, strongest at the front. */
function orbit(c: Ctx): void {
  const g = c.createLinearGradient(0, -30, 0, 30);
  g.addColorStop(0, 'rgba(255,214,102,0.12)');
  g.addColorStop(1, 'rgba(255,226,140,0.75)');
  c.strokeStyle = g;
  c.lineWidth = 3;
  c.beginPath();
  c.ellipse(0, 0, 100, 30, 0, 0, Math.PI * 2);
  c.stroke();
}

function ring(c: Ctx): void {
  for (const [w, col] of [
    [13, 'rgba(255,190,50,0.2)'],
    [6, 'rgba(255,205,70,0.85)'],
    [2, 'rgba(255,250,225,1)'],
  ] as const) {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.beginPath();
    c.arc(0, 0, RING_R, 0, Math.PI * 2);
    c.stroke();
  }
}

/** Clear in the middle so he is seen through it; its rim holds the light, with a window's gleam above and its echo below. */
function bubble(c: Ctx): void {
  const r = BUBBLE_R;
  const g = c.createRadialGradient(0, 0, r * 0.35, 0, 0, r);
  g.addColorStop(0, 'rgba(150,215,255,0.04)');
  g.addColorStop(0.62, 'rgba(130,205,250,0.12)');
  g.addColorStop(0.86, 'rgba(120,200,250,0.34)');
  g.addColorStop(0.95, 'rgba(196,170,255,0.55)');
  g.addColorStop(1, 'rgba(235,250,255,0.9)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.95)';
  c.lineWidth = 3;
  c.stroke();
  const arc = (rad: number, a0: number, a1: number, w: number, col: string): void => {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.beginPath();
    c.arc(0, 0, rad, a0, a1);
    c.stroke();
  };
  arc(r * 0.86, Math.PI * 1.08, Math.PI * 1.36, 15, 'rgba(255,255,255,0.8)');
  arc(r * 0.86, Math.PI * 1.43, Math.PI * 1.47, 13, 'rgba(255,255,255,0.75)');
  arc(r * 0.89, Math.PI * 0.12, Math.PI * 0.32, 7, 'rgba(255,214,240,0.6)');
}

function flat(c: Ctx, draw: () => void): void {
  c.save();
  c.scale(1, MARK_FLAT);
  draw();
  c.restore();
}

/** The mark: a glassy rim lying on the ground, dark outside so it reads on any floor. */
function mark(c: Ctx): void {
  flat(c, () => {
    for (const [w, col] of [
      [13, 'rgba(31,33,56,0.35)'],
      [8, 'rgba(255,138,61,0.95)'],
      [2.5, 'rgba(255,240,215,0.95)'],
    ] as const) {
      c.strokeStyle = col;
      c.lineWidth = w;
      c.beginPath();
      c.arc(0, 0, MARK_R, 0, Math.PI * 2);
      c.stroke();
    }
  });
}

/** What fills the mark as the missile comes. */
function fill(c: Ctx): void {
  flat(c, () => {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, MARK_R);
    g.addColorStop(0, 'rgba(255,170,80,0.35)');
    g.addColorStop(1, 'rgba(255,120,45,0.7)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, MARK_R, 0, Math.PI * 2);
    c.fill();
  });
}

export function prepareClearArt(scene: Phaser.Scene): void {
  const paint = (key: string, w: number, h: number, draw: (c: Ctx) => void): void =>
    paintTexture(scene, key, w, h, draw, 0);
  paint(CLEAR_ART.star, STAR_R + 5, STAR_R + 5, star);
  paint(CLEAR_ART.orbit, 104, 34, orbit);
  paint(CLEAR_ART.ring, RING_R + 8, RING_R + 8, ring);
  paint(CLEAR_ART.bubble, BUBBLE_R + 4, BUBBLE_R + 4, bubble);
  paint(CLEAR_ART.mark, MARK_HALF.w, MARK_HALF.h, mark);
  paint(CLEAR_ART.fill, MARK_HALF.w, MARK_HALF.h, fill);
}
