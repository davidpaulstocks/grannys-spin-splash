/** The small pictures of the Garden's life, painted once into canvases at load: nothing to download. Ink outlines, flat fills, one highlight. */

import { CanvasTexture, SRGBColorSpace } from 'three';

import { INK } from './life.data';

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) throw new Error('no 2d canvas');
  g.lineJoin = 'round';
  g.lineCap = 'round';
  return [c, g];
}

function tex(c: HTMLCanvasElement): CanvasTexture {
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

function ellipse(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  rot = 0,
): void {
  g.beginPath();
  g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
}

/** Wings open, seen from the front: two upper and two lower, both sides alike. */
export function butterfly(wing: string, spot: string): CanvasTexture {
  const [c, g] = canvas(96, 64);
  g.lineWidth = 3;
  g.strokeStyle = INK;
  for (const s of [-1, 1]) {
    g.save();
    g.translate(48, 32);
    g.scale(s, 1);
    g.fillStyle = wing;
    ellipse(g, 21, -10, 21, 17, -0.45);
    g.fill();
    g.stroke();
    ellipse(g, 15, 14, 14, 11, 0.5);
    g.fill();
    g.stroke();
    g.fillStyle = spot;
    ellipse(g, 24, -12, 7, 5, -0.45);
    g.fill();
    ellipse(g, 15, 14, 4, 3, 0.5);
    g.fill();
    g.restore();
  }
  g.fillStyle = INK;
  ellipse(g, 48, 32, 3.2, 14);
  g.fill();
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(47, 19);
  g.quadraticCurveTo(42, 8, 38, 6);
  g.moveTo(49, 19);
  g.quadraticCurveTo(54, 8, 58, 6);
  g.stroke();
  return tex(c);
}

export function ladybird(): CanvasTexture {
  const [c, g] = canvas(64, 48);
  g.lineWidth = 3;
  g.strokeStyle = INK;
  g.fillStyle = INK;
  ellipse(g, 50, 24, 9, 9);
  g.fill();
  g.fillStyle = '#d9583f';
  ellipse(g, 28, 24, 22, 17);
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(12, 24);
  g.lineTo(46, 24);
  g.stroke();
  g.fillStyle = INK;
  for (const [x, y] of [
    [22, 15],
    [22, 33],
    [34, 14],
    [34, 34],
  ] as const) {
    ellipse(g, x, y, 3.4, 3.4);
    g.fill();
  }
  g.fillStyle = 'rgba(255,255,255,0.45)';
  ellipse(g, 20, 13, 6, 2.6, -0.3);
  g.fill();
  return tex(c);
}

/** A sparrow facing right. */
export function bird(): CanvasTexture {
  const [c, g] = canvas(80, 72);
  g.lineWidth = 3;
  g.strokeStyle = INK;
  g.fillStyle = '#8c6b4f';
  g.beginPath();
  g.moveTo(14, 38);
  g.lineTo(2, 30);
  g.lineTo(6, 46);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = '#a98562';
  ellipse(g, 36, 40, 26, 19, -0.1);
  g.fill();
  g.stroke();
  g.fillStyle = '#f0e2c6';
  ellipse(g, 44, 49, 16, 10, -0.1);
  g.fill();
  g.fillStyle = '#7a5b42';
  ellipse(g, 30, 36, 15, 9, 0.35);
  g.fill();
  g.stroke();
  g.fillStyle = '#a98562';
  ellipse(g, 56, 26, 13, 12);
  g.fill();
  g.stroke();
  g.fillStyle = '#f2b24c';
  g.beginPath();
  g.moveTo(66, 22);
  g.lineTo(78, 27);
  g.lineTo(66, 31);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = INK;
  ellipse(g, 58, 24, 2.6, 2.6);
  g.fill();
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(34, 58);
  g.lineTo(34, 68);
  g.moveTo(44, 58);
  g.lineTo(44, 68);
  g.stroke();
  return tex(c);
}

export function bee(): CanvasTexture {
  const [c, g] = canvas(48, 40);
  g.lineWidth = 2.6;
  g.strokeStyle = INK;
  g.fillStyle = 'rgba(235,248,255,0.85)';
  ellipse(g, 20, 10, 9, 6, -0.5);
  g.fill();
  g.stroke();
  ellipse(g, 30, 9, 8, 5.5, 0.2);
  g.fill();
  g.stroke();
  g.fillStyle = '#f5c842';
  ellipse(g, 26, 24, 17, 11);
  g.fill();
  g.stroke();
  g.fillStyle = INK;
  g.fillRect(20, 14, 4, 20);
  g.fillRect(29, 14, 4, 20);
  ellipse(g, 40, 22, 5, 5);
  g.fill();
  return tex(c);
}

/** A soft round glow (white; tinted by the material). */
export function glow(): CanvasTexture {
  const [c, g] = canvas(128, 128);
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.35, 'rgba(255,255,255,0.55)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return tex(c);
}

/** A thin soft ring (white, tinted by the material), for water on the lawn. */
export function ring(): CanvasTexture {
  const [c, g] = canvas(128, 128);
  const r = g.createRadialGradient(64, 64, 34, 64, 64, 62);
  r.addColorStop(0, 'rgba(255,255,255,0)');
  r.addColorStop(0.55, 'rgba(255,255,255,0.95)');
  r.addColorStop(0.75, 'rgba(255,255,255,0.5)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return tex(c);
}

/** A faint rainbow arc, soft and pale. */
export function rainbow(): CanvasTexture {
  const [c, g] = canvas(192, 100);
  const bands = ['#ff9a9a', '#ffc58a', '#fff0a0', '#a8e6a0', '#9fd2ff', '#c7a8ff'];
  bands.forEach((col, i) => {
    g.strokeStyle = col;
    g.lineWidth = 7;
    g.beginPath();
    g.arc(96, 96, 88 - i * 7, Math.PI, 0);
    g.stroke();
  });
  return tex(c);
}
