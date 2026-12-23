/** The juice's one baked picture: the thread of water between two links of a chain (white, tinted per link), a soft glow round a bright core. */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { THREAD } from './juice.data';

export const JUICE_ART = {
  thread: 'carn_juice_thread',
  wet: (i: number): string => `carn_juice_wet${i}`,
} as const;

/** How many wet patches are baked, and their radius at scale 1 (logical px). */
export const WET_VARIANTS = 3;
export const WET_R = 60;

/** The thread picture's length at scale 1, logical px (it is drawn across the whole baked square). */
export const THREAD_PX = 64;

/** A small seeded sequence, so a patch's shape is the same every run. */
function seeded(seed: number): () => number {
  let a = seed * 9301 + 49297;
  return () => {
    a = (a * 9301 + 49297) % 233280;
    return a / 233280;
  };
}

/** A wet patch: a soft body of overlapping round lobes and a few flung drops, no outline (water on a wall, not paint). */
function bakeWet(scene: Phaser.Scene, i: number): void {
  bakeGraphics(scene, JUICE_ART.wet(i), WET_R, (g) => {
    const rnd = seeded(i + 11);
    g.fillStyle(0xffffff, 0.55).fillCircle(0, 0, WET_R * 0.42);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + rnd() * 0.6;
      const d = WET_R * (0.25 + rnd() * 0.2);
      g.fillStyle(0xffffff, 0.45).fillCircle(
        Math.cos(a) * d,
        Math.sin(a) * d,
        WET_R * (0.16 + rnd() * 0.1),
      );
    }
    for (let k = 0; k < 5; k++) {
      const a = rnd() * Math.PI * 2;
      const d = WET_R * (0.68 + rnd() * 0.22);
      g.fillStyle(0xffffff, 0.6).fillCircle(Math.cos(a) * d, Math.sin(a) * d, 2.5 + rnd() * 3);
    }
    // A run down the wall from the bottom of the patch.
    g.fillStyle(0xffffff, 0.4).fillRoundedRect(-3, WET_R * 0.2, 6, WET_R * (0.45 + rnd() * 0.3), 3);
  });
}

/** Bakes the thread and the wet patches (idempotent). */
export function bakeJuiceArt(scene: Phaser.Scene): void {
  const half = THREAD_PX / 2;
  const h = THREAD.thickPx / 2;
  bakeGraphics(scene, JUICE_ART.thread, half, (g) => {
    // The glow: rounded bars laid over each other, faint at the edge, stronger toward the middle.
    for (let i = 0; i < 5; i++) {
      const t = h * (1 - i / 5);
      g.fillStyle(0xffffff, 0.14).fillRoundedRect(-half, -t, THREAD_PX, t * 2, t);
    }
    // The core: a bright line down the middle.
    g.fillStyle(0xffffff, 0.95).fillRoundedRect(
      -half + 2,
      -h * 0.28,
      THREAD_PX - 4,
      h * 0.56,
      h * 0.28,
    );
  });
  for (let i = 0; i < WET_VARIANTS; i++) bakeWet(scene, i);
}

/** The colour `hex` taken a share `k` of the way toward `to`. */
export function toward(hex: number, to: number, k: number): number {
  const ch = (c: number, s: number): number => (c >> s) & 0xff;
  const mix = (s: number): number => Math.round(ch(hex, s) + (ch(to, s) - ch(hex, s)) * k);
  return (mix(16) << 16) | (mix(8) << 8) | mix(0);
}
