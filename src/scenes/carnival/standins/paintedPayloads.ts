/**
 * The painted pictures of the phase-3 payloads: a rain cloud (what shows until the Blender clouds have
 * arrived, and in the aim's preview), the falling streak, the mist it falls through and a wave's crest.
 * White and pale greys, tinted by the launcher's colour like the flat shapes they replace.
 */

import type Phaser from 'phaser';

import { LINE, bead, paintTexture, seeded, wash, type Ctx } from './paintKit';
import { PAINTED_STANDINS_ON, RAIN_LOOK } from './standins.data';

export const STREAK_KEY = 'std_streak';
export const MIST_KEY = 'std_mist';
/** The mist picture's size, px. */
export const MIST = { w: 64, h: 64 } as const;

const CLOUD_WASH = [
  [0, '#fffdf6'],
  [0.4, '#f6f8fa'],
  [0.72, '#d3e1ef'],
  [1, '#9db4d6'],
] as const;

function puffs(c: Ctx, w: number, h: number): void {
  const rnd = seeded(6);
  const all: [number, number, number][] = [
    [-0.33, 0.14, 0.27],
    [0.33, 0.16, 0.25],
    [-0.13, -0.1, 0.36],
    [0.14, -0.04, 0.33],
    [0, 0.2, 0.26],
  ];
  const big = all.map(([x, y, r]): [number, number, number] => [x * w, y * h, r * h]);
  const small = big.flatMap(([x, y, r]) =>
    Array.from({ length: 5 }, (_, i): [number, number, number] => {
      const a = Math.PI * (0.9 + (i / 4) * 1.2) + rnd() * 0.3;
      return [x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.65, r * (0.36 + rnd() * 0.18)];
    }),
  );
  c.fillStyle = LINE;
  for (const [x, y, r] of [...big, ...small]) {
    c.beginPath();
    c.arc(x, y, r + 1.8, 0, Math.PI * 2);
    c.fill();
  }
  for (const [x, y, r] of [...small, ...big]) {
    c.fillStyle = wash(c, x, y, r, CLOUD_WASH);
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
}

function crest(c: Ctx, w: number, h: number): void {
  const k = h / 90;
  const body = (): void => {
    c.beginPath();
    c.moveTo(-45 * k, 44 * k);
    c.bezierCurveTo(-46 * k, 4 * k, -34 * k, -34 * k, 6 * k, -36 * k);
    c.bezierCurveTo(30 * k, -37 * k, 44 * k, -22 * k, 41 * k, -4 * k);
    c.bezierCurveTo(36 * k, -16 * k, 22 * k, -18 * k, 14 * k, -8 * k);
    c.bezierCurveTo(4 * k, 6 * k, 12 * k, 30 * k, 34 * k, 44 * k);
    c.closePath();
  };
  body();
  c.strokeStyle = LINE;
  c.lineWidth = 5;
  c.stroke();
  const g = c.createLinearGradient(-w * 0.4, -h * 0.4, w * 0.25, h * 0.5);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.4, '#e2edf6');
  g.addColorStop(0.75, '#a9c3d8');
  g.addColorStop(1, '#87a5c0');
  c.fillStyle = g;
  c.fill();
  c.save();
  body();
  c.clip();
  // The water drawn up the face: long strokes that follow the curl.
  for (let i = 0; i < 6; i++) {
    c.strokeStyle = i % 2 ? 'rgba(255,255,255,0.75)' : 'rgba(120,150,182,0.45)';
    c.lineWidth = (i % 2 ? 2.6 : 3.6) * k;
    const o = i * 7 * k;
    c.beginPath();
    c.moveTo(-38 * k + o, 46 * k);
    c.bezierCurveTo(
      -37 * k + o,
      10 * k,
      -28 * k + o * 0.8,
      -22 * k + o * 0.5,
      10 * k,
      -28 * k + o * 0.6,
    );
    c.stroke();
  }
  c.restore();
  const rnd = seeded(9);
  for (let i = 0; i < 13; i++) {
    const a = Math.PI * (1.08 + (i / 12) * 0.95);
    const r = (4.5 + rnd() * 4.5) * k;
    bead(c, (3 + Math.cos(a) * 38) * k, (-1 + Math.sin(a) * 35) * k, r, 1.2);
  }
  bead(c, 46 * k, -26 * k, 3 * k, 1.2);
  bead(c, 47 * k, -10 * k, 2.2 * k, 1.2);
}

/** Paints the cloud, the crest, the streak and the mist. Call before the flat shapes are baked. */
export function paintPayloads(
  scene: Phaser.Scene,
  cloud: { key: string; w: number; h: number },
  wave: { key: string; w: number; h: number },
): void {
  if (!PAINTED_STANDINS_ON) return;
  paintTexture(scene, cloud.key, cloud.w / 2 + 4, cloud.h / 2 + 4, (c) =>
    puffs(c, cloud.w, cloud.h),
  );
  paintTexture(scene, wave.key, wave.w / 2 + 8, wave.h / 2 + 8, (c) => crest(c, wave.w, wave.h));
  const { streakW: w, streakH: h } = RAIN_LOOK;
  paintTexture(
    scene,
    STREAK_KEY,
    w / 2,
    h / 2,
    (c) => {
      // A long thin drop: nothing at its tail, a round bright head, soft at both sides.
      const along = c.createLinearGradient(0, -h / 2, 0, h / 2);
      along.addColorStop(0, 'rgba(255,255,255,0)');
      along.addColorStop(0.6, 'rgba(236,245,252,0.6)');
      along.addColorStop(0.93, 'rgba(255,255,255,1)');
      along.addColorStop(1, 'rgba(255,255,255,0.7)');
      for (const [wide, a] of [
        [1, 0.35],
        [0.62, 0.55],
        [0.34, 1],
      ] as const) {
        const half = (w / 2) * wide;
        c.globalAlpha = a;
        c.fillStyle = along;
        c.beginPath();
        c.moveTo(0, -h / 2);
        c.quadraticCurveTo(half * 0.5, h * 0.1, half, h / 2 - half);
        c.arc(0, h / 2 - half, half, 0, Math.PI);
        c.quadraticCurveTo(-half * 0.5, h * 0.1, 0, -h / 2);
        c.fill();
      }
      c.globalAlpha = 1;
    },
    0,
  );
  paintTexture(
    scene,
    MIST_KEY,
    MIST.w / 2,
    MIST.h / 2,
    (c) => {
      // Fine slices, faint at the sides and at the foot, so no edge shows anywhere.
      const n = 32;
      for (let i = 0; i < n; i++) {
        const x = i / (n - 1);
        const a = Math.sin(Math.PI * x) ** 1.6;
        const g = c.createLinearGradient(0, -MIST.h / 2, 0, MIST.h / 2);
        g.addColorStop(0, `rgba(226,238,250,${a.toFixed(3)})`);
        g.addColorStop(0.55, `rgba(226,238,250,${(a * 0.6).toFixed(3)})`);
        g.addColorStop(1, 'rgba(226,238,250,0)');
        c.fillStyle = g;
        c.fillRect((i / n - 0.5) * MIST.w, -MIST.h / 2, MIST.w / n, MIST.h);
      }
    },
    0,
  );
}
