/** The moments' own pictures, each painted once into a texture: a thick water-and-light shock ring, a fat star, a chunky drop, one wedge of the rainbow and the sun rays. */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';
import { RAINBOW_SPLASH } from './moments.data';

export const MOMENT_ART = {
  shock: 'moment_shock',
  star: 'moment_star',
  drop: 'moment_drop',
  wedge: 'moment_wedge',
  rays: 'moment_rays',
  cloud: 'moment_cloud',
  bloom: 'moment_bloom',
} as const;

export const SHOCK_R = 128;
export const STAR_R = 26;
export const DROP_R = 20;
export const RAYS_R = 240;
/** The wedge texture: the band's outer radius, its depth, in texture px. */
export const WEDGE = { outer: 400, depth: 116, pad: 4 } as const;

const BANDS = ['#FF6B6B', '#FF8A3D', '#FFC93C', '#7FD9A8', '#4DB3E5', '#7B7FE8', '#C78BE8'];

function canvas(
  scene: Phaser.Scene,
  key: string,
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D) => void,
): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, Math.ceil(w), Math.ceil(h));
  if (!tex) return;
  draw(tex.getContext());
  tex.refresh();
}

/** Points of a fat five-pointed star. */
function star(r: number, inner: number): { x: number; y: number }[] {
  return Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const q = i % 2 ? inner : r;
    return { x: Math.cos(a) * q, y: Math.sin(a) * q };
  });
}

/** The angle one wedge covers. */
export const WEDGE_RAD = Math.PI / RAINBOW_SPLASH.wedges;

/** Bakes everything (idempotent). */
export function bakeMomentArt(scene: Phaser.Scene): void {
  // A ring with a hard bright front edge and a soft tail inside it: reads as a wave, not a drawn circle.
  canvas(scene, MOMENT_ART.shock, SHOCK_R * 2 + 8, SHOCK_R * 2 + 8, (c) => {
    const m = SHOCK_R + 4;
    const g = c.createRadialGradient(m, m, SHOCK_R * 0.5, m, m, SHOCK_R);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.62, 'rgba(255,255,255,0.18)');
    g.addColorStop(0.86, 'rgba(255,255,255,0.75)');
    g.addColorStop(0.95, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, m * 2, m * 2);
  });
  bakeGraphics(scene, MOMENT_ART.star, STAR_R + 6, (g) => {
    const out = star(STAR_R, STAR_R * 0.56);
    g.fillStyle(COLOUR.sunnyGold, 1).lineStyle(5, COLOUR.ink, 1);
    g.fillPoints(out, true).strokePoints(out, true, true);
    g.fillStyle(0xfff1a8, 1).fillPoints(
      star(STAR_R * 0.5, STAR_R * 0.28).map((p) => ({ x: p.x - 2, y: p.y - 3 })),
      true,
    );
  });
  bakeGraphics(scene, MOMENT_ART.drop, DROP_R + 5, (g) => {
    g.fillStyle(shade(COLOUR.waterBlue, 0.55), 1).fillCircle(0, 0, DROP_R + 2);
    g.fillStyle(COLOUR.waterBlue, 1).fillCircle(0, 0, DROP_R);
    g.fillStyle(0x9fdcf7, 1).fillCircle(-2, -3, DROP_R * 0.7);
    g.fillStyle(0xffffff, 1).fillCircle(-6, -7, DROP_R * 0.34);
  });
  // A fat little cloud: the rainbow's feet stand in one each.
  bakeGraphics(scene, MOMENT_ART.cloud, 74, (g) => {
    const puffs = [
      [-40, 10, 26],
      [-14, -8, 34],
      [22, -4, 30],
      [44, 12, 22],
      [2, 14, 30],
    ] as const;
    for (const [x, y, r] of puffs) g.fillStyle(0xb9cfe4, 1).fillCircle(x, y + 3, r + 3);
    for (const [x, y, r] of puffs) g.fillStyle(0xffffff, 1).fillCircle(x, y, r);
  });
  // One wedge: its own circle's centre lies straight below the texture's middle.
  const half = Math.sin(WEDGE_RAD / 2 + 0.012) * WEDGE.outer + WEDGE.pad;
  canvas(scene, MOMENT_ART.wedge, half * 2, WEDGE.depth + WEDGE.pad * 2 + 6, (c) => {
    const cx = half;
    const cy = WEDGE.pad + WEDGE.outer;
    const a0 = -Math.PI / 2 - WEDGE_RAD / 2 - 0.01;
    const a1 = -Math.PI / 2 + WEDGE_RAD / 2 + 0.01;
    const arc = (r: number, w: number, col: string): void => {
      c.strokeStyle = col;
      c.lineWidth = w;
      c.beginPath();
      c.arc(cx, cy, r, a0, a1);
      c.stroke();
    };
    const band = (WEDGE.depth - 12) / BANDS.length;
    arc(WEDGE.outer - WEDGE.depth / 2, WEDGE.depth, '#F5F2E8');
    BANDS.forEach((col, i) => arc(WEDGE.outer - 6 - band * (i + 0.5), band + 1, col));
    // A long highlight along the outer bands: wet, not flat.
    arc(WEDGE.outer - 14, 5, 'rgba(255,255,255,0.55)');
  });
  // A firework caught open: streaks thinning toward the middle, each with a bright bead, two lengths by turns.
  canvas(scene, MOMENT_ART.bloom, SHOCK_R * 2 + 8, SHOCK_R * 2 + 8, (c) => {
    c.translate(SHOCK_R + 4, SHOCK_R + 4);
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      const len = (i % 2 ? 0.66 : 1) * (SHOCK_R - 10);
      const from = len * 0.34;
      c.save();
      c.rotate(a);
      c.globalAlpha = i % 2 ? 0.75 : 0.95;
      c.beginPath();
      c.moveTo(from, 0);
      c.lineTo(len, -4.5);
      c.lineTo(len, 4.5);
      c.closePath();
      c.fill();
      c.globalAlpha = 1;
      c.beginPath();
      c.arc(len, 0, i % 2 ? 5.5 : 7.5, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
  });
  canvas(scene, MOMENT_ART.rays, RAYS_R * 2, RAYS_R * 2, (c) => {
    const g = c.createRadialGradient(RAYS_R, RAYS_R, 20, RAYS_R, RAYS_R, RAYS_R);
    g.addColorStop(0, 'rgba(255,241,168,0.95)');
    g.addColorStop(0.55, 'rgba(255,201,60,0.55)');
    g.addColorStop(1, 'rgba(255,201,60,0)');
    c.fillStyle = g;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const w = i % 2 ? 0.1 : 0.16;
      c.beginPath();
      c.moveTo(RAYS_R, RAYS_R);
      c.arc(RAYS_R, RAYS_R, RAYS_R, a - w, a + w);
      c.closePath();
      c.fill();
    }
  });
}
