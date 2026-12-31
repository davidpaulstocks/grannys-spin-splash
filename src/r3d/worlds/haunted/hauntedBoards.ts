/** The Haunted House's boards, painted in code: the stairs' fronts and treads with their worn runner, their panelled side, the post at their foot, the ceiling. */

import { INK, ball, box, shade, type Ctx } from '../toyshop/toyDraw';

const WOOD = '#8d5a6a';

/** The front of a step with a worn runner; the boards beside it. */
export function riser(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = shade(WOOD, 0.94);
  c.fillRect(x, y, w, h);
  c.fillStyle = '#5fae9c';
  c.fillRect(x + w * 0.24, y, w * 0.52, h);
  c.fillStyle = '#ffd98a';
  for (const k of [0.27, 0.71]) c.fillRect(x + w * k, y, w * 0.02, h);
  c.fillStyle = 'rgba(30,20,60,0.3)';
  c.fillRect(x, y, w, h * 0.24);
  c.fillStyle = INK;
  c.fillRect(x, y + h - 4, w, 4);
}
export function tread(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = shade(WOOD, 1.18);
  c.fillRect(x, y, w, h);
  c.fillStyle = '#74c4ae';
  c.fillRect(x + w * 0.24, y, w * 0.52, h);
  c.fillStyle = '#ffe3a0';
  for (const k of [0.27, 0.71]) c.fillRect(x + w * k, y, w * 0.02, h);
  c.fillStyle = 'rgba(255,255,255,0.4)';
  c.fillRect(x, y + h - 12, w, 6);
  c.fillStyle = INK;
  c.fillRect(x, y + h - 5, w, 5);
}

/** The panelled side of the stairs, and the boards of the ceiling. */
export function sideBoards(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = '#7a5272';
  c.fillRect(x, y, w, h);
  c.fillStyle = 'rgba(30,20,60,0.3)';
  for (const k of [0.3, 0.64, 0.97]) c.fillRect(x + w * k, y, 4, h);
  c.fillStyle = '#c48d92';
  c.fillRect(x, y, w, h * 0.08);
  c.fillStyle = INK;
  c.fillRect(x, y + h * 0.08, w, 3);
}
export function ceilingBoards(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = '#5b4478';
  c.fillRect(x, y, w, h);
  c.fillStyle = 'rgba(30,18,60,0.35)';
  for (let i = 0; i < 9; i++) c.fillRect(x + (i * w) / 9, y, 4, h);
  c.fillStyle = '#7b5470';
  c.fillRect(x, y + h * 0.4, w, h * 0.22);
  c.fillStyle = INK;
  c.fillRect(x, y + h * 0.4, w, 3);
  c.fillRect(x, y + h * 0.62, w, 4);
}

export function newel(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  box(c, cx - w * 0.28, y + h * 0.26, w * 0.56, h * 0.73, 6, '#a86f78');
  box(c, cx - w * 0.38, y + h * 0.24, w * 0.76, h * 0.08, 5, '#c98f8e');
  box(c, cx - w * 0.38, y + h * 0.88, w * 0.76, h * 0.11, 5, '#c98f8e');
  ball(c, cx, y + h * 0.13, w * 0.33, '#7fe0bc');
}
