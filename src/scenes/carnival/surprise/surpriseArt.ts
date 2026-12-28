/**
 * The surprises' pictures, each painted once into a canvas texture and reused: a striped party hat, the
 * leader's gold crown, a soft rainbow arc, the rainbow for the screen's edges, a firework burst, a
 * rainbow halo for the giants, a small rainbow icon, and the cue's disc and bead.
 */

import type Phaser from 'phaser';

import { paintStandIns } from '../standins/standInPictures';

export const SURPRISE_ART = {
  hat: 'surprise_hat',
  crown: 'surprise_crown',
  arc: 'surprise_arc',
  edge: 'surprise_edge',
  burst: 'surprise_burst',
  halo: 'surprise_halo',
  rainbowIcon: 'surprise_rainbow_icon',
  disc: 'surprise_disc',
  bead: 'surprise_bead',
} as const;

/** Red to violet, the game's own warm hues first. */
const BANDS = ['#FF6B6B', '#FF8A3D', '#FFC93C', '#7FD9A8', '#4DB3E5', '#7B7FE8', '#C78BE8'];
const INK = '#1F2138';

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

function rainbowArc(c: Ctx, cx: number, cy: number, outer: number, band: number): void {
  BANDS.forEach((col, i) => {
    c.strokeStyle = col;
    c.lineWidth = band + 1;
    c.beginPath();
    c.arc(cx, cy, outer - band / 2 - i * band, Math.PI, Math.PI * 2);
    c.stroke();
  });
}

function hat(c: Ctx): void {
  // A cone with stripes and a pompom, outlined in Ink.
  c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(8, 60);
  c.lineTo(32, 6);
  c.lineTo(56, 60);
  c.closePath();
  c.fillStyle = '#FF6BA8';
  c.fill();
  c.save();
  c.clip();
  c.fillStyle = '#FFC93C';
  for (let i = 0; i < 5; i++) {
    c.beginPath();
    c.moveTo(0, 18 + i * 12);
    c.lineTo(64, 6 + i * 12);
    c.lineTo(64, 12 + i * 12);
    c.lineTo(0, 24 + i * 12);
    c.fill();
  }
  c.restore();
  c.strokeStyle = INK;
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(8, 60);
  c.lineTo(32, 6);
  c.lineTo(56, 60);
  c.closePath();
  c.stroke();
  c.fillStyle = '#7FD9A8';
  c.beginPath();
  c.arc(32, 8, 7, 0, Math.PI * 2);
  c.fill();
  c.stroke();
}

function crown(c: Ctx): void {
  const pts = [
    [6, 56],
    [6, 18],
    [24, 36],
    [40, 8],
    [56, 36],
    [74, 18],
    [74, 56],
  ];
  c.lineJoin = 'round';
  c.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? c.moveTo(x ?? 0, y ?? 0) : c.lineTo(x ?? 0, y ?? 0)));
  c.closePath();
  const g = c.createLinearGradient(0, 8, 0, 56);
  g.addColorStop(0, '#FFF1A8');
  g.addColorStop(0.5, '#FFC93C');
  g.addColorStop(1, '#D8901C');
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = INK;
  c.lineWidth = 4;
  c.stroke();
  for (const [x, y, col] of [
    [40, 44, '#FF6BA8'],
    [20, 46, '#4DB3E5'],
    [60, 46, '#7FD9A8'],
  ] as const) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, 5, 0, Math.PI * 2);
    c.fill();
    c.lineWidth = 2;
    c.stroke();
  }
  for (const [x, y] of [
    [6, 18],
    [40, 8],
    [74, 18],
  ] as const) {
    c.fillStyle = '#FFF6C8';
    c.beginPath();
    c.arc(x, y, 5, 0, Math.PI * 2);
    c.fill();
    c.lineWidth = 2;
    c.stroke();
  }
}

/** Paints the surprises' pictures (once a game). */
export function warmSurpriseArt(scene: Phaser.Scene): void {
  canvas(scene, SURPRISE_ART.hat, 64, 64, hat);
  canvas(scene, SURPRISE_ART.crown, 80, 64, crown);
  paintStandIns(scene);
  canvas(scene, SURPRISE_ART.arc, 512, 270, (c) => {
    // Soft: drawn with a blur so the bands melt into each other at the edges.
    c.filter = 'blur(3px)';
    rainbowArc(c, 256, 262, 250, 15);
    c.filter = 'none';
  });
  canvas(scene, SURPRISE_ART.edge, 24, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    BANDS.forEach((col, i) => g.addColorStop(i / (BANDS.length - 1), col));
    c.fillStyle = g;
    c.fillRect(0, 0, 24, 256);
    // Fades toward the screen's middle.
    const f = c.createLinearGradient(0, 0, 24, 0);
    f.addColorStop(0, 'rgba(0,0,0,0)');
    f.addColorStop(1, 'rgba(0,0,0,1)');
    c.globalCompositeOperation = 'destination-out';
    c.fillStyle = f;
    c.fillRect(0, 0, 24, 256);
  });
  canvas(scene, SURPRISE_ART.burst, 256, 256, (c) => {
    // A firework: rays of every colour, long and short, round a white heart.
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const len = i % 2 === 0 ? 124 : 84;
      const g = c.createLinearGradient(128, 128, 128 + Math.cos(a) * len, 128 + Math.sin(a) * len);
      g.addColorStop(0, 'rgba(255,255,240,0.95)');
      g.addColorStop(0.35, BANDS[i % BANDS.length] ?? '#FFC93C');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.strokeStyle = g;
      c.lineWidth = i % 2 === 0 ? 7 : 5;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(128 + Math.cos(a) * 18, 128 + Math.sin(a) * 18);
      c.lineTo(128 + Math.cos(a) * len, 128 + Math.sin(a) * len);
      c.stroke();
    }
    const h = c.createRadialGradient(128, 128, 0, 128, 128, 40);
    h.addColorStop(0, 'rgba(255,255,245,1)');
    h.addColorStop(1, 'rgba(255,240,170,0)');
    c.fillStyle = h;
    c.fillRect(0, 0, 256, 256);
  });
  canvas(scene, SURPRISE_ART.halo, 128, 128, (c) => {
    BANDS.forEach((col, i) => {
      const g = c.createRadialGradient(64, 64, 20 + i * 5, 64, 64, 30 + i * 5);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.5, col);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.globalAlpha = 0.5;
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
    });
  });
  canvas(scene, SURPRISE_ART.rainbowIcon, 72, 48, (c) => {
    c.strokeStyle = INK;
    c.lineWidth = 34;
    c.beginPath();
    c.arc(36, 44, 22, Math.PI, Math.PI * 2);
    c.stroke();
    rainbowArc(c, 36, 44, 32, 4.2);
    c.fillStyle = '#F5F2E8';
    c.strokeStyle = INK;
    c.lineWidth = 2.5;
    for (const x of [8, 64]) {
      c.beginPath();
      c.arc(x, 40, 7, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
  });
  canvas(scene, SURPRISE_ART.disc, 96, 96, (c) => {
    c.fillStyle = 'rgba(31,33,56,0.62)';
    c.beginPath();
    c.arc(48, 48, 46, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = 'rgba(245,242,232,0.9)';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(48, 48, 44, 0, Math.PI * 2);
    c.stroke();
  });
  canvas(scene, SURPRISE_ART.bead, 24, 24, (c) => {
    c.fillStyle = INK;
    c.beginPath();
    c.arc(12, 12, 10, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#FFFFFF';
    c.beginPath();
    c.arc(12, 12, 7.5, 0, Math.PI * 2);
    c.fill();
  });
}
