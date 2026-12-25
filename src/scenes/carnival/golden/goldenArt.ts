/**
 * The golden pictures, each painted once into a canvas texture and reused: a golden copy of any
 * creature's picture (its own drawing turned to polished gold, light from the top), a soft gold glow, a
 * four-point sparkle, a gold bead for the frenzy's clock, and a soft gold edge for the screen's rim.
 */

import type Phaser from 'phaser';

import { GOLDEN_LOOK } from './golden.data';

export const GOLD_ART = {
  glow: 'golden_glow',
  sparkle: 'golden_sparkle',
  bead: 'golden_bead',
  edge: 'golden_edge',
  rays: 'golden_rays',
} as const;

type Ctx = CanvasRenderingContext2D;

function canvas(
  scene: Phaser.Scene,
  key: string,
  w: number,
  h: number,
  draw: (c: Ctx) => void,
): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;
  draw(tex.getContext());
  tex.refresh();
}

/** Paints the shared golden pictures (once a game). */
export function warmGoldenArt(scene: Phaser.Scene): void {
  canvas(scene, GOLD_ART.glow, 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,236,150,0.95)');
    g.addColorStop(0.35, 'rgba(255,201,60,0.55)');
    g.addColorStop(1, 'rgba(255,170,40,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  canvas(scene, GOLD_ART.rays, 192, 192, (c) => {
    // Twelve soft rays round a bright heart: the halo a prize turns in.
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      const g = c.createLinearGradient(96, 96, 96 + Math.cos(a) * 96, 96 + Math.sin(a) * 96);
      g.addColorStop(0, 'rgba(255,240,170,0.9)');
      g.addColorStop(1, 'rgba(255,201,60,0)');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(96, 96);
      c.arc(96, 96, 96, a - 0.11, a + 0.11);
      c.closePath();
      c.fill();
    }
  });
  canvas(scene, GOLD_ART.sparkle, 64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,255,240,1)');
    g.addColorStop(0.25, 'rgba(255,232,140,0.9)');
    g.addColorStop(1, 'rgba(255,200,60,0)');
    c.fillStyle = g;
    c.beginPath();
    // A four-point star: long thin rays and a round heart.
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 - Math.PI / 2;
      const r = i % 2 === 0 ? 31 : 6;
      const x = 32 + Math.cos(a) * r;
      const y = 32 + Math.sin(a) * r;
      if (i === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(255,255,245,0.95)';
    c.beginPath();
    c.arc(32, 32, 5, 0, Math.PI * 2);
    c.fill();
  });
  canvas(scene, GOLD_ART.bead, 32, 32, (c) => {
    c.fillStyle = 'rgba(31,33,56,0.55)';
    c.beginPath();
    c.arc(16, 17, 12, 0, Math.PI * 2);
    c.fill();
    const g = c.createRadialGradient(12, 11, 1, 16, 16, 12);
    g.addColorStop(0, '#FFF6C8');
    g.addColorStop(0.45, '#FFC93C');
    g.addColorStop(1, '#D8901C');
    c.fillStyle = g;
    c.beginPath();
    c.arc(16, 16, 10.5, 0, Math.PI * 2);
    c.fill();
  });
  canvas(scene, GOLD_ART.edge, 8, 128, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, 'rgba(255,201,60,0.85)');
    g.addColorStop(0.4, 'rgba(255,201,60,0.3)');
    g.addColorStop(1, 'rgba(255,201,60,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 8, 128);
  });
}

/** Gold by lightness: deep bronze in the shadows, gold in the middle, near white at the top. */
const GOLD_STOPS: readonly (readonly [number, number, number, number])[] = [
  [0, 70, 34, 6],
  [0.3, 168, 98, 14],
  [0.58, 245, 178, 40],
  [0.8, 255, 218, 96],
  [1, 255, 250, 222],
];

function goldAt(l: number): [number, number, number] {
  for (let i = 1; i < GOLD_STOPS.length; i++) {
    const b = GOLD_STOPS[i];
    const a = GOLD_STOPS[i - 1];
    if (!a || !b || l > b[0]) continue;
    const k = (l - a[0]) / (b[0] - a[0]);
    return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k];
  }
  return [255, 250, 222];
}

/** Turns every pixel of the canvas to gold by its lightness (a gradient map, with a little more contrast). */
function goldMap(c: Ctx, w: number, h: number): void {
  const img = c.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    if ((d[i + 3] ?? 0) === 0) continue;
    const l = (0.3 * (d[i] ?? 0) + 0.59 * (d[i + 1] ?? 0) + 0.11 * (d[i + 2] ?? 0)) / 255;
    const k = Math.max(0, Math.min(1, (l - 0.5) * 1.25 + 0.5));
    const [r, g, b] = goldAt(k);
    d[i] = r;
    d[i + 1] = g;
    d[i + 2] = b;
  }
  c.putImageData(img, 0, 0);
}

/**
 * The golden copy of the picture `key` (frame `frame`): its own drawing, every line kept, turned to gold
 * (a gradient map by lightness: bronze shadows, gold, near-white highlights) with a polished sheen,
 * its outline kept dark. Returns the copy's key, or null when the picture cannot be read.
 */
export function goldenCopy(
  scene: Phaser.Scene,
  key: string,
  frame?: string | number,
): string | null {
  const out = `golden:${key}:${frame ?? ''}`;
  if (scene.textures.exists(out)) return out;
  if (!scene.textures.exists(key)) return null;
  const f = scene.textures.getFrame(key, frame);
  const src = f?.source?.image as CanvasImageSource | undefined;
  if (!f || !src || f.cutWidth < 4 || f.cutHeight < 4) return null;
  const k = Math.min(1, GOLDEN_LOOK.bakeMaxPx / f.cutHeight);
  const w = Math.max(4, Math.round(f.cutWidth * k));
  const h = Math.max(4, Math.round(f.cutHeight * k));
  const pad = 2;
  const tex = scene.textures.createCanvas(out, w + pad * 2, h + pad * 2);
  if (!tex) return null;
  const c = tex.getContext();
  const draw = (): void =>
    c.drawImage(src, f.cutX, f.cutY, f.cutWidth, f.cutHeight, pad, pad, w, h);
  draw();
  goldMap(c, w + pad * 2, h + pad * 2);
  // A sheen across the top third: polished, not painted.
  const sheen = c.createLinearGradient(0, pad, w * 0.6, pad + h * 0.7);
  sheen.addColorStop(0, 'rgba(255,255,235,0)');
  sheen.addColorStop(0.42, 'rgba(255,255,235,0)');
  sheen.addColorStop(0.5, 'rgba(255,255,235,0.55)');
  sheen.addColorStop(0.58, 'rgba(255,255,235,0)');
  c.fillStyle = sheen;
  c.fillRect(0, 0, w + pad * 2, h + pad * 2);
  // Back to the picture's own shape.
  c.globalCompositeOperation = 'destination-in';
  draw();
  c.globalCompositeOperation = 'source-over';
  tex.refresh();
  return out;
}
