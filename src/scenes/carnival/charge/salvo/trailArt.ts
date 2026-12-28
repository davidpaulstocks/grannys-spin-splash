/** The water trailing a salvo's bomb, painted once: a foamy tail, bright at the bomb and breaking into drops (tinted live). */

import type Phaser from 'phaser';

export const SALVO_TRAIL = 'salvo_trail';
const W = 256;
const H = 72;
/** Drops along the tail's edges: how far back (share), how far out (of the half height), radius, px. */
const DROPS = [
  [0.3, -0.72, 6],
  [0.42, 0.66, 7],
  [0.56, -0.5, 5],
  [0.68, 0.42, 5],
  [0.8, -0.24, 4],
  [0.92, 0.1, 3],
] as const;

/** Bakes the trail (does nothing if it is there): its head is the picture's right edge. */
export function warmTrail(scene: Phaser.Scene): void {
  if (scene.textures.exists(SALVO_TRAIL)) return;
  const t = scene.textures.createCanvas(SALVO_TRAIL, W, H);
  if (!t) return;
  const c = t.getContext();
  c.translate(W, H / 2);
  const tail = (half: number, len: number, head: number): void => {
    const g = c.createLinearGradient(0, 0, -len, 0);
    g.addColorStop(0, `rgba(255,255,255,${head})`);
    g.addColorStop(0.5, `rgba(255,255,255,${head * 0.6})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, -half);
    c.bezierCurveTo(-len * 0.35, -half * 0.95, -len * 0.6, -half * 0.4, -len, 0);
    c.bezierCurveTo(-len * 0.6, half * 0.4, -len * 0.35, half * 0.95, 0, half);
    c.fill();
  };
  tail((H / 2) * 0.86, W, 0.6);
  tail((H / 2) * 0.4, W * 0.8, 0.85);
  c.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [back, out, r] of DROPS) {
    c.beginPath();
    c.arc(-back * W, (out * H) / 2, r, 0, Math.PI * 2);
    c.fill();
  }
  t.refresh();
}
