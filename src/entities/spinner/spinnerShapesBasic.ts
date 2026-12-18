/** The shared spinner shapes: blades (pinwheel, fan, windmill, propeller, whirligig), the cog, the disco ball and the golden star. */

import Phaser from 'phaser';

import { COLOUR } from '../../utils/colour';
import type { SpinnerDef } from './spinner.types';
import { OUTLINE_WIDTH, colourAt, dimColour, fillAndOutline } from './spinnerShapeKit';

export function drawBlades(g: Phaser.GameObjects.Graphics, def: SpinnerDef, dim: number): void {
  for (let i = 0; i < def.blades; i++) {
    const a = (i / def.blades) * Math.PI * 2;
    g.fillStyle(dimColour(colourAt(def, i), dim), 1);
    switch (def.style) {
      case 'pinwheel':
        drawPinwheelBlade(g, a, def.r);
        break;
      case 'fan':
        drawFanBlade(g, a, def.r);
        break;
      case 'windmill':
        drawWindmillBlade(g, a, def.r);
        break;
      case 'propeller':
        drawPropellerBlade(g, a, def.r);
        break;
      case 'whirligig':
        drawWhirligigBlade(g, a, def.r);
        break;
      default:
        break; // cog/disco/golden have their own draw functions, no per-blade loop.
    }
  }
}

export function drawPinwheelBlade(g: Phaser.GameObjects.Graphics, a: number, r: number): void {
  const sweep = Math.PI * 0.44;
  g.beginPath();
  g.moveTo(0, 0);
  for (let t = 0; t <= 1.01; t += 0.1) {
    const ang = a + t * sweep;
    const d = r * (0.18 + t * 0.82);
    g.lineTo(Math.cos(ang) * d, Math.sin(ang) * d);
  }
  g.lineTo(Math.cos(a + sweep * 0.5) * r * 0.22, Math.sin(a + sweep * 0.5) * r * 0.22);
  g.closePath();
  fillAndOutline(g);
}

export function drawFanBlade(g: Phaser.GameObjects.Graphics, a: number, r: number): void {
  const sweep = Math.PI * 0.3;
  const inner = r * 0.18;
  g.beginPath();
  g.moveTo(Math.cos(a - sweep / 2) * inner, Math.sin(a - sweep / 2) * inner);
  g.lineTo(Math.cos(a - sweep / 2) * r, Math.sin(a - sweep / 2) * r);
  g.lineTo(Math.cos(a) * r * 1.05, Math.sin(a) * r * 1.05);
  g.lineTo(Math.cos(a + sweep / 2) * r, Math.sin(a + sweep / 2) * r);
  g.lineTo(Math.cos(a + sweep / 2) * inner, Math.sin(a + sweep / 2) * inner);
  g.closePath();
  fillAndOutline(g);
}

export function drawWindmillBlade(g: Phaser.GameObjects.Graphics, a: number, r: number): void {
  const halfWidth = 9;
  const cx = Math.cos(a);
  const cy = Math.sin(a);
  const px = Math.cos(a + Math.PI / 2);
  const py = Math.sin(a + Math.PI / 2);
  g.beginPath();
  g.moveTo(px * halfWidth, py * halfWidth);
  g.lineTo(cx * r + px * halfWidth, cy * r + py * halfWidth);
  g.lineTo(cx * r - px * halfWidth, cy * r - py * halfWidth);
  g.lineTo(-px * halfWidth, -py * halfWidth);
  g.closePath();
  fillAndOutline(g);
}

export function drawPropellerBlade(g: Phaser.GameObjects.Graphics, a: number, r: number): void {
  const sweep = Math.PI * 0.24;
  g.beginPath();
  g.moveTo(0, 0);
  for (let t = 0; t <= 1.01; t += 0.1) {
    const ang = a + t * sweep;
    const d = r * (0.1 + t * 0.9);
    g.lineTo(Math.cos(ang) * d, Math.sin(ang) * d);
  }
  for (let t = 1; t >= -0.01; t -= 0.1) {
    const ang = a + t * sweep + 0.38;
    const d = r * (0.1 + t * 0.9) * 0.5;
    g.lineTo(Math.cos(ang) * d, Math.sin(ang) * d);
  }
  g.closePath();
  fillAndOutline(g);
}

export function drawWhirligigBlade(g: Phaser.GameObjects.Graphics, a: number, r: number): void {
  const sweep = Math.PI * 0.28;
  g.beginPath();
  g.moveTo(Math.cos(a) * r * 0.12, Math.sin(a) * r * 0.12);
  for (let t = 0; t <= 1.01; t += 0.1) {
    const ang = a + t * sweep;
    const d = r * (0.12 + t * 0.85);
    g.lineTo(Math.cos(ang) * d, Math.sin(ang) * d);
  }
  g.lineTo(Math.cos(a + sweep + 0.12) * r * 0.45, Math.sin(a + sweep + 0.12) * r * 0.45);
  g.lineTo(Math.cos(a + 0.18) * r * 0.12, Math.sin(a + 0.18) * r * 0.12);
  g.closePath();
  fillAndOutline(g);
}

export function drawCog(g: Phaser.GameObjects.Graphics, def: SpinnerDef, dim: number): void {
  const r = def.r;
  const teeth = 10;
  const inner = r * 0.62;
  const toothWidth = (Math.PI / teeth) * 0.55;
  g.fillStyle(dimColour(colourAt(def, 0), dim), 1);
  g.beginPath();
  for (let i = 0; i < teeth; i++) {
    const base = (i / teeth) * Math.PI * 2;
    g.lineTo(Math.cos(base - toothWidth) * inner, Math.sin(base - toothWidth) * inner);
    g.lineTo(Math.cos(base - toothWidth) * r, Math.sin(base - toothWidth) * r);
    g.lineTo(Math.cos(base + toothWidth) * r, Math.sin(base + toothWidth) * r);
    g.lineTo(Math.cos(base + toothWidth) * inner, Math.sin(base + toothWidth) * inner);
  }
  g.closePath();
  fillAndOutline(g);
  g.lineStyle(1.5, dimColour(colourAt(def, 1), dim * 0.5), 0.7);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    g.lineBetween(
      Math.cos(a) * inner * 0.25,
      Math.sin(a) * inner * 0.25,
      Math.cos(a) * inner * 0.95,
      Math.sin(a) * inner * 0.95,
    );
  }
  g.fillStyle(dimColour(colourAt(def, 3), dim * 0.7), 1);
  g.fillCircle(0, 0, inner * 0.3);
}

export function drawDisco(g: Phaser.GameObjects.Graphics, def: SpinnerDef, dim: number): void {
  const r = def.r;
  g.fillStyle(dimColour(colourAt(def, 0), dim), 1);
  g.fillCircle(0, 0, r);
  const tile = r / 4;
  for (let gx = -r; gx < r; gx += tile) {
    for (let gy = -r; gy < r; gy += tile) {
      const cx = gx + tile / 2;
      const cy = gy + tile / 2;
      if (Math.sqrt(cx * cx + cy * cy) >= r - 1) continue;
      const bright = (Math.floor(gx / tile) + Math.floor(gy / tile)) % 2 === 0;
      g.fillStyle(bright ? 0xffffff : 0x777777, dim * 0.65);
      g.fillRect(gx + 1, gy + 1, tile - 2, tile - 2);
    }
  }
  g.lineStyle(OUTLINE_WIDTH, COLOUR.ink, 0.9);
  g.strokeCircle(0, 0, r);
}

export function drawStarPath(g: Phaser.GameObjects.Graphics, outer: number, inner: number): void {
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 === 0 ? outer : inner;
    const x = Math.cos(a) * rad;
    const y = Math.sin(a) * rad;
    if (i === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.closePath();
}

export function drawGolden(g: Phaser.GameObjects.Graphics, def: SpinnerDef, dim: number): void {
  g.fillStyle(dimColour(colourAt(def, 0), dim), 1);
  drawStarPath(g, def.r, def.r * 0.4);
  fillAndOutline(g);
  g.fillStyle(dimColour(colourAt(def, 2), dim), 1);
  drawStarPath(g, def.r * 0.55, def.r * 0.4 * 0.55);
  g.fillPath();
}
