/**
 * The pulse's pictures, each painted once into a canvas texture and reused: the milestone medal and its
 * pips, the wrapped present, the wordless pictograms (coin, lightning, water burst, heart, confetti,
 * golden star, present), the bubble a pictogram rides in, the surge's ring and the trail's face frame.
 * Ink outlines, light from the top left, palette colours only.
 */

import type Phaser from 'phaser';

export const PULSE_ART = {
  medal: 'pulse_medal',
  pipOff: 'pulse_pip_off',
  pipOn: 'pulse_pip_on',
  gift: 'pulse_gift',
  bubble: 'pulse_bubble',
  aura: 'pulse_aura',
  frame: 'pulse_frame',
  glow: 'pulse_glow',
} as const;

/** The pictograms (wordless "what you got"). */
export type Glyph = 'coin' | 'bolt' | 'burst' | 'heart' | 'confetti' | 'star' | 'gift';
export const glyphKey = (g: Glyph): string => `pulse_glyph_${g}`;

type Ctx = CanvasRenderingContext2D;
const INK = '#1F2138';
const GOLD = '#FFC93C';
const GOLD_DEEP = '#E89A1E';
const CLOUD = '#F5F2E8';
const PINK = '#FF6BA8';
const BLUE = '#4DB3E5';
const MINT = '#7FD9A8';
const ORANGE = '#FF8A3D';
const RED = '#E5383B';

function paint(
  scene: Phaser.Scene,
  key: string,
  w: number,
  h: number,
  draw: (c: Ctx) => void,
): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;
  const c = tex.getContext();
  c.lineJoin = 'round';
  c.lineCap = 'round';
  draw(c);
  tex.refresh();
}

function disc(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  fill: string | CanvasGradient,
  line = 0,
): void {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
  if (line > 0) {
    c.lineWidth = line;
    c.strokeStyle = INK;
    c.stroke();
  }
}

function goldFill(c: Ctx, x: number, y: number, r: number): CanvasGradient {
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, '#FFF1A8');
  g.addColorStop(0.55, GOLD);
  g.addColorStop(1, GOLD_DEEP);
  return g;
}

function star(c: Ctx, x: number, y: number, ro: number, ri: number, n = 5): void {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = (i * Math.PI) / n - Math.PI / 2;
    const r = i % 2 === 0 ? ro : ri;
    if (i === 0) c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    else c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  c.closePath();
}

function heartPath(c: Ctx, x: number, y: number, s: number): void {
  c.beginPath();
  c.moveTo(x, y + s * 0.85);
  c.bezierCurveTo(x - s * 1.25, y + s * 0.05, x - s * 0.9, y - s * 0.95, x, y - s * 0.35);
  c.bezierCurveTo(x + s * 0.9, y - s * 0.95, x + s * 1.25, y + s * 0.05, x, y + s * 0.85);
  c.closePath();
}

function present(c: Ctx, cx: number, cy: number, s: number, box: string, band: string): void {
  // The box, its lid, the ribbon's cross and a two-loop bow.
  const w = s * 0.8;
  const h = s * 0.62;
  const top = cy - h * 0.25;
  c.lineWidth = s * 0.06;
  c.strokeStyle = INK;
  c.fillStyle = box;
  c.beginPath();
  c.roundRect(cx - w / 2, top, w, h, s * 0.06);
  c.fill();
  c.stroke();
  c.fillStyle = box;
  c.beginPath();
  c.roundRect(cx - w * 0.58, top - s * 0.16, w * 1.16, s * 0.2, s * 0.05);
  c.fill();
  c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.28)';
  c.fillRect(cx - w * 0.46, top + s * 0.06, w * 0.18, h * 0.7);
  c.fillStyle = band;
  c.fillRect(cx - s * 0.08, top - s * 0.16, s * 0.16, h + s * 0.16);
  c.strokeRect(cx - s * 0.08, top - s * 0.16, s * 0.16, h + s * 0.16);
  for (const d of [-1, 1]) {
    c.beginPath();
    c.ellipse(cx + d * s * 0.17, top - s * 0.26, s * 0.17, s * 0.11, d * -0.5, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  }
  disc(c, cx, top - s * 0.2, s * 0.07, band, s * 0.05);
}

/** Paints every pulse picture (once a game). */
export function warmPulseArt(scene: Phaser.Scene): void {
  paint(scene, PULSE_ART.glow, 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,245,200,0.9)');
    g.addColorStop(0.4, 'rgba(255,201,60,0.45)');
    g.addColorStop(1, 'rgba(255,201,60,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  paint(scene, PULSE_ART.medal, 256, 300, (c) => {
    // Ribbon tails behind, then the gold disc with a pink heart and a star.
    c.lineWidth = 7;
    c.strokeStyle = INK;
    for (const [d, col] of [
      [-1, PINK],
      [1, BLUE],
    ] as const) {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(128 + d * 18, 180);
      c.lineTo(128 + d * 78, 292);
      c.lineTo(128 + d * 50, 270);
      c.lineTo(128 + d * 34, 296);
      c.lineTo(128 + d * -16, 190);
      c.closePath();
      c.fill();
      c.stroke();
    }
    disc(c, 128, 128, 118, goldFill(c, 128, 128, 118), 8);
    c.lineWidth = 5;
    c.strokeStyle = 'rgba(31,33,56,0.35)';
    c.beginPath();
    c.arc(128, 128, 92, 0, Math.PI * 2);
    c.stroke();
    disc(c, 128, 128, 80, CLOUD, 5);
  });
  paint(scene, PULSE_ART.pipOff, 64, 64, (c) => disc(c, 32, 32, 24, 'rgba(245,242,232,0.85)', 5));
  paint(scene, PULSE_ART.pipOn, 64, 64, (c) => {
    disc(c, 32, 32, 26, goldFill(c, 32, 32, 26), 5);
    disc(c, 24, 23, 6, 'rgba(255,255,245,0.9)');
  });
  paint(scene, PULSE_ART.gift, 256, 256, (c) => present(c, 128, 140, 210, PINK, GOLD));
  paint(scene, PULSE_ART.bubble, 160, 160, (c) => {
    disc(c, 80, 76, 62, CLOUD, 6);
    c.fillStyle = CLOUD;
    c.beginPath();
    c.moveTo(66, 132);
    c.lineTo(80, 156);
    c.lineTo(94, 132);
    c.fill();
  });
  paint(scene, PULSE_ART.aura, 192, 192, (c) => {
    const g = c.createRadialGradient(96, 96, 50, 96, 96, 96);
    g.addColorStop(0, 'rgba(77,179,229,0)');
    g.addColorStop(0.6, 'rgba(120,210,255,0.85)');
    g.addColorStop(1, 'rgba(77,179,229,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 192, 192);
  });
  paint(scene, PULSE_ART.frame, 128, 128, (c) => {
    disc(c, 64, 64, 58, goldFill(c, 64, 64, 58), 6);
    disc(c, 64, 64, 46, '#CFE9F7', 4);
  });
  warmGlyphs(scene);
}

function warmGlyphs(scene: Phaser.Scene): void {
  const g = (k: Glyph, draw: (c: Ctx) => void): void => paint(scene, glyphKey(k), 128, 128, draw);
  g('coin', (c) => {
    disc(c, 64, 64, 50, goldFill(c, 64, 64, 50), 6);
    c.lineWidth = 5;
    c.strokeStyle = GOLD_DEEP;
    c.beginPath();
    c.arc(64, 64, 34, 0, Math.PI * 2);
    c.stroke();
    star(c, 64, 66, 20, 9);
    c.fillStyle = GOLD_DEEP;
    c.fill();
  });
  g('bolt', (c) => {
    c.beginPath();
    c.moveTo(76, 8);
    c.lineTo(28, 72);
    c.lineTo(60, 72);
    c.lineTo(48, 120);
    c.lineTo(100, 50);
    c.lineTo(68, 50);
    c.closePath();
    c.fillStyle = GOLD;
    c.fill();
    c.lineWidth = 7;
    c.strokeStyle = INK;
    c.stroke();
  });
  g('burst', (c) => {
    star(c, 64, 64, 56, 26, 8);
    c.fillStyle = BLUE;
    c.fill();
    c.lineWidth = 6;
    c.strokeStyle = INK;
    c.stroke();
    disc(c, 64, 64, 18, CLOUD);
  });
  g('heart', (c) => {
    heartPath(c, 64, 62, 44);
    c.fillStyle = RED;
    c.fill();
    c.lineWidth = 7;
    c.strokeStyle = INK;
    c.stroke();
    disc(c, 46, 46, 9, 'rgba(255,255,255,0.7)');
  });
  g('confetti', (c) => {
    const bits: [number, number, string][] = [
      [30, 34, PINK],
      [92, 28, BLUE],
      [24, 92, MINT],
      [100, 96, ORANGE],
    ];
    c.lineWidth = 4;
    c.strokeStyle = INK;
    for (const [x, y, col] of bits) {
      c.fillStyle = col;
      c.beginPath();
      c.roundRect(x - 10, y - 6, 20, 12, 4);
      c.fill();
      c.stroke();
    }
    star(c, 64, 64, 34, 15);
    c.fillStyle = GOLD;
    c.fill();
    c.lineWidth = 6;
    c.stroke();
  });
  g('star', (c) => {
    star(c, 64, 66, 54, 24);
    c.fillStyle = goldFill(c, 64, 66, 54);
    c.fill();
    c.lineWidth = 7;
    c.strokeStyle = INK;
    c.stroke();
  });
  g('gift', (c) => present(c, 64, 70, 104, PINK, GOLD));
}
