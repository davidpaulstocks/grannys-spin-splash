/**
 * The damage feel's pictures, made once: the soft edge strips (a real gradient, drawn on a small
 * canvas and stretched), the crack star and the splat that land on the glass, a shard, the shadow
 * that falls over Granny's hands, and the two halves of a broken heart. White where they are tinted.
 */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';
import { EDGE_LOOK, edgeProfile } from './edgeLook';
import { HEART_RED, heartPoints } from './heartArt';

export const FEEL_ART = {
  /** Opaque along the top, clear at the bottom (the top and bottom edges). */
  edgeV: 'feel_edge_v',
  /** Opaque along the left, clear at the right (the side edges). */
  edgeH: 'feel_edge_h',
  /** A corner of the frame: opaque along its two outer sides (top and left), clear inside. */
  corner: 'feel_edge_corner',
  crack: 'feel_crack',
  splat: 'feel_splat',
  shard: 'feel_shard',
  shadow: 'feel_shadow',
  halfL: 'feel_heart_l',
  halfR: 'feel_heart_r',
} as const;

/** Half sizes of the baked pictures, px (a picture at `BAKED_SCALE` is twice this across). */
export const CRACK_HALF = 130;
export const SPLAT_HALF = 112;
export const SHARD_HALF = 14;
export const SHADOW_HALF_W = 100;
export const SHADOW_HALF_H = 46;
export const HALF_HEART_HALF = 34;

const EDGE_LONG = EDGE_LOOK.texels;
const EDGE_SHORT = 4;
const HEART_R = 27;
/** The crack down a broken heart, bottom to top, as shares of its radius. */
const ZIGZAG: readonly (readonly [number, number])[] = [
  [0.13, 0.52],
  [-0.11, 0.16],
  [0.09, -0.12],
];
/** The crack star's rays: angle (turns), length share, and where its kink sits. */
const RAYS: readonly (readonly [number, number, number])[] = [
  [0.02, 1, 0.12],
  [0.13, 0.7, -0.1],
  [0.24, 0.92, 0.08],
  [0.36, 0.62, -0.13],
  [0.47, 0.85, 0.1],
  [0.58, 0.72, -0.07],
  [0.69, 0.98, 0.12],
  [0.8, 0.64, -0.1],
  [0.91, 0.82, 0.09],
];
/** The splat's spikes: angle (turns), reach px, base half-width px, blob radius px. */
const SPIKES: readonly (readonly [number, number, number, number])[] = [
  [0.0, 96, 20, 12],
  [0.09, 66, 16, 8],
  [0.17, 88, 19, 11],
  [0.27, 60, 15, 8],
  [0.36, 100, 21, 12],
  [0.46, 70, 17, 9],
  [0.55, 92, 19, 10],
  [0.64, 62, 15, 8],
  [0.73, 98, 20, 12],
  [0.83, 68, 16, 9],
  [0.92, 84, 18, 10],
];
const BODY_R = 46;
const OUTLINE = 4;

/** The strip's alpha at texel `i` from its outer end (`edgeProfile`: solid, then falling to clear). */
const edgeAlphaAt = (i: number): string => edgeProfile(i / (EDGE_LONG - 1)).toFixed(4);

/** A strip that is opaque at its outer end and clear at its inner end (`edgeLook.ts`). */
function bakeEdge(scene: Phaser.Scene, key: string, vertical: boolean): void {
  if (scene.textures.exists(key)) return;
  const w = vertical ? EDGE_SHORT : EDGE_LONG;
  const h = vertical ? EDGE_LONG : EDGE_SHORT;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;
  const ctx = tex.context;
  for (let i = 0; i < EDGE_LONG; i++) {
    ctx.fillStyle = `rgba(255,255,255,${edgeAlphaAt(i)})`;
    if (vertical) ctx.fillRect(0, i, w, 1);
    else ctx.fillRect(i, 0, 1, h);
  }
  tex.refresh();
}

/** The frame's corner: as opaque as the nearer of its two outer sides makes it, so the frame has no doubled-up corners. */
function bakeCorner(scene: Phaser.Scene, key: string): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, EDGE_LONG, EDGE_LONG);
  if (!tex) return;
  const ctx = tex.context;
  // L-shaped bands, each one distance from the two outer sides; every pixel is painted once.
  for (let i = 0; i < EDGE_LONG; i++) {
    ctx.fillStyle = `rgba(255,255,255,${edgeAlphaAt(i)})`;
    ctx.fillRect(i, i, EDGE_LONG - i, 1);
    ctx.fillRect(i, i + 1, 1, EDGE_LONG - i - 1);
  }
  tex.refresh();
}

function spikes(g: Phaser.GameObjects.Graphics, grow: number): void {
  g.fillCircle(0, 0, BODY_R + grow);
  for (const [turn, reach, half, blob] of SPIKES) {
    const a = turn * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const w = half + grow;
    g.fillTriangle(-s * w, c * w, s * w, -c * w, c * (reach + grow), s * (reach + grow));
    g.fillCircle(c * reach, s * reach, blob + grow);
  }
}

function halfPoints(right: boolean): { x: number; y: number }[] {
  const all = heartPoints(HEART_R);
  const tip = Math.floor(all.length / 2);
  const zig = ZIGZAG.map(([x, y]) => ({ x: x * HEART_R, y: y * HEART_R }));
  if (right) return [...all.slice(0, tip + 1), ...zig];
  const top = all[0] ?? { x: 0, y: 0 };
  return [...all.slice(tip), top, ...[...zig].reverse()];
}

function bakeHalf(scene: Phaser.Scene, key: string, right: boolean): void {
  bakeGraphics(scene, key, HALF_HEART_HALF, (g) => {
    const pts = halfPoints(right);
    g.fillStyle(HEART_RED, 1).fillPoints(pts, true);
    g.lineStyle(OUTLINE, COLOUR.ink, 1).strokePoints(pts, true);
    if (!right) g.fillStyle(0xffffff, 0.95).fillEllipse(-HEART_R * 0.42, -HEART_R * 0.34, 9, 6);
    else g.fillStyle(shade(HEART_RED, 0.8), 1).fillEllipse(HEART_R * 0.4, HEART_R * 0.42, 10, 8);
  });
}

/** Makes every picture (idempotent; the textures outlive the scene). */
export function bakeFeelArt(scene: Phaser.Scene): void {
  bakeEdge(scene, FEEL_ART.edgeV, true);
  bakeEdge(scene, FEEL_ART.edgeH, false);
  bakeCorner(scene, FEEL_ART.corner);
  bakeGraphics(scene, FEEL_ART.crack, CRACK_HALF, (g) => {
    for (const pass of [0, 1]) {
      g.lineStyle(pass === 0 ? 8 : 3.5, pass === 0 ? COLOUR.ink : 0xffffff, 1);
      for (const [turn, len, kink] of RAYS) {
        const a = turn * Math.PI * 2;
        const r = (CRACK_HALF - 6) * len;
        const mid = a + kink;
        g.beginPath();
        g.moveTo(Math.cos(a) * 12, Math.sin(a) * 12);
        g.lineTo(Math.cos(mid) * r * 0.55, Math.sin(mid) * r * 0.55);
        g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        g.strokePath();
      }
    }
  });
  bakeGraphics(scene, FEEL_ART.splat, SPLAT_HALF, (g) => {
    g.fillStyle(COLOUR.ink, 1);
    spikes(g, OUTLINE);
    g.fillStyle(0xffffff, 1);
    spikes(g, 0);
    g.fillStyle(COLOUR.ink, 0.12).fillEllipse(10, 12, 52, 40);
  });
  bakeGraphics(scene, FEEL_ART.shard, SHARD_HALF, (g) => {
    const pts = [
      { x: -9, y: 8 },
      { x: 10, y: 5 },
      { x: 1, y: -11 },
    ];
    g.fillStyle(0xffffff, 1).fillPoints(pts, true);
    g.lineStyle(3, COLOUR.ink, 1).strokePoints(pts, true);
  });
  bakeGraphicsRect(scene, FEEL_ART.shadow, SHADOW_HALF_W, SHADOW_HALF_H, (g) => {
    const steps = 10;
    for (let i = steps; i >= 1; i--)
      g.fillStyle(COLOUR.ink, 0.16).fillEllipse(
        0,
        0,
        (SHADOW_HALF_W * 2 - 4) * (i / steps),
        (SHADOW_HALF_H * 2 - 4) * (i / steps),
      );
  });
  bakeHalf(scene, FEEL_ART.halfL, false);
  bakeHalf(scene, FEEL_ART.halfR, true);
}
