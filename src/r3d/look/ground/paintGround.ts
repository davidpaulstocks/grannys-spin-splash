/** The baked ground clutter, fence weathering and soft decals. */

import {
  INK,
  GREENS,
  at,
  between,
  css,
  leaf,
  lump,
  pick,
  soft,
  type Col,
  type Ctx,
  type Dice,
} from './paintKit';
import { tileFbm } from './noise';

/** A stone: lumpy, lit on top, dark underneath, a speck of moss. */
export function paintStone(ctx: Ctx, w: number, h: number, r: Dice): void {
  const base: Col = pick(r, [
    [0.55, 0.53, 0.48],
    [0.5, 0.48, 0.44],
    [0.6, 0.56, 0.5],
  ] as const);
  lump(ctx, w / 2, h * 0.58, w * 0.44, h * 0.36, r, 10, 0.1);
  const g = ctx.createLinearGradient(0, h * 0.2, 0, h * 0.95);
  g.addColorStop(0, css(base, 1, 1.25));
  g.addColorStop(1, css(base, 1, 0.62));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = css(INK, 0.7);
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.save();
  ctx.clip();
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = css(INK, between(r, 0.05, 0.16));
    ctx.fillRect(w * r(), h * r(), between(r, 1, 3), between(r, 1, 2.5));
  }
  soft(ctx, w * between(r, 0.3, 0.7), h * 0.3, w * 0.16, h * 0.1, GREENS[1] ?? INK, 0.75);
  ctx.restore();
}

/** A fallen leaf, dry and curled. */
export function paintFallen(ctx: Ctx, w: number, h: number, r: Dice): void {
  const c = pick(r, [
    [0.78, 0.5, 0.2],
    [0.7, 0.36, 0.18],
    [0.84, 0.68, 0.24],
  ] as const);
  leaf(ctx, 4, h / 2, 0, w - 8, h * 0.4, c, 1);
  ctx.strokeStyle = css(INK, 0.45);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(5, h / 2);
  ctx.lineTo(w - 6, h / 2);
  ctx.stroke();
}

/** A twig with two stubs. */
export function paintTwig(ctx: Ctx, w: number, h: number, r: Dice): void {
  ctx.strokeStyle = css([0.4, 0.29, 0.2]);
  ctx.lineCap = 'round';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(4, h * 0.6);
  ctx.quadraticCurveTo(w * 0.5, h * 0.3, w - 5, h * 0.55);
  ctx.stroke();
  ctx.lineWidth = 2.2;
  for (const x of [0.35, 0.65]) {
    ctx.beginPath();
    ctx.moveTo(w * x, h * 0.45);
    ctx.lineTo(w * x + between(r, 4, 10), h * 0.08);
    ctx.stroke();
  }
}

/** Three toadstools, red with white spots. */
export function paintMush(ctx: Ctx, w: number, h: number, r: Dice): void {
  for (const [x, s] of [
    [0.3, 0.8],
    [0.68, 1],
    [0.5, 0.6],
  ] as const) {
    const cx = w * x;
    const base = h - 4;
    ctx.fillStyle = css([0.93, 0.88, 0.76]);
    ctx.fillRect(cx - 4 * s, base - 22 * s, 8 * s, 22 * s);
    ctx.strokeStyle = css(INK, 0.7);
    ctx.lineWidth = 1.4;
    ctx.strokeRect(cx - 4 * s, base - 22 * s, 8 * s, 22 * s);
    ctx.beginPath();
    ctx.ellipse(cx, base - 22 * s, 15 * s, 11 * s, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = css([0.78, 0.2, 0.16]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = css([0.97, 0.94, 0.86]);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(
        cx + (i - 1) * 7 * s + (r() - 0.5) * 2,
        base - 27 * s - (i % 2) * 2,
        2.1 * s,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  }
}

/** Weathered board grain: streaks, a knot, a dark foot. Dark brown with alpha, laid over a board. */
export function paintGrain(ctx: Ctx, w: number, h: number, r: Dice): void {
  const brown: Col = [0.22, 0.14, 0.1];
  for (let i = 0; i < 26; i++) {
    const x = w * between(r, 0.08, 0.92);
    ctx.strokeStyle = css(brown, between(r, 0.1, 0.42));
    ctx.lineWidth = between(r, 0.8, 2.4);
    ctx.beginPath();
    const y0 = h * r() * 0.6;
    ctx.moveTo(x, y0);
    ctx.bezierCurveTo(
      x + (r() - 0.5) * 8,
      y0 + h * 0.2,
      x + (r() - 0.5) * 8,
      y0 + h * 0.4,
      x + (r() - 0.5) * 4,
      y0 + h * between(r, 0.3, 0.55),
    );
    ctx.stroke();
  }
  const kx = w * between(r, 0.3, 0.7);
  const ky = h * between(r, 0.25, 0.6);
  for (const k of [3, 2, 1]) {
    ctx.strokeStyle = css(brown, 0.45);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(kx, ky, k * 3.4, k * 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  const g = ctx.createLinearGradient(0, h * 0.7, 0, h);
  g.addColorStop(0, css(brown, 0));
  g.addColorStop(1, css(brown, 0.5));
  ctx.fillStyle = g;
  ctx.fillRect(0, h * 0.7, w, h * 0.3);
  const t = ctx.createLinearGradient(0, 0, 0, h * 0.12);
  t.addColorStop(0, css([0.9, 0.8, 0.6], 0.16));
  t.addColorStop(1, css([0.9, 0.8, 0.6], 0));
  ctx.fillStyle = t;
  ctx.fillRect(0, 0, w, h * 0.12);
}

/** Moss on a ledge: a cushion of small round clumps in three greens. */
export function paintMoss(ctx: Ctx, w: number, h: number, r: Dice): void {
  for (let i = 0; i < 70; i++) {
    const x = w * between(r, 0.08, 0.92);
    const arch = 1 - Math.abs(x / w - 0.5) * 1.6;
    const y = h - 4 - r() * h * 0.8 * Math.max(0.15, arch);
    ctx.beginPath();
    ctx.arc(x, y, between(r, 2.4, 5.4), 0, Math.PI * 2);
    ctx.fillStyle = css(pick(r, GREENS), 1, between(r, 0.9, 1.4));
    ctx.fill();
  }
}

/** A tiny daisy, face on. */
export function paintDaisyDot(ctx: Ctx, w: number, h: number): void {
  const cx = w / 2;
  const cy = h / 2;
  for (let i = 0; i < 9; i++)
    leaf(ctx, cx, cy, (i / 9) * Math.PI * 2, 10, 3.6, [0.94, 0.93, 0.88], 1.2);
  ctx.beginPath();
  ctx.arc(cx, cy, 3.6, 0, Math.PI * 2);
  ctx.fillStyle = css([0.96, 0.78, 0.2]);
  ctx.fill();
}

/** A flat decal on the lawn: a soft ellipse of colour broken by noise, so no edge is straight. */
export function paintPatch(
  ctx: Ctx,
  kind: 'path' | 'damp' | 'clover',
  w: number,
  h: number,
  r: Dice,
): void {
  const img = ctx.createImageData(w, h);
  const col: Col =
    kind === 'path' ? [0.66, 0.54, 0.36] : kind === 'damp' ? [0.14, 0.3, 0.2] : [0.5, 0.7, 0.36];
  const top = kind === 'path' ? 0.5 : kind === 'damp' ? 0.4 : 0.55;
  const seed = kind === 'path' ? 3 : kind === 'damp' ? 9 : 14;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const dx = (x / w) * 2 - 1;
      const dy = (y / h) * 2 - 1;
      const n = tileFbm(x / w, y / h, 4, 3, seed);
      const d = Math.hypot(dx, dy * 1.05) + (n - 0.5) * 0.7;
      const a = Math.max(0, Math.min(1, (0.98 - d) / 0.5)) * top;
      const grain = 0.88 + 0.24 * tileFbm(x / w, y / h, 16, 2, seed + 5);
      const i = (y * w + x) * 4;
      img.data[i] = Math.min(255, col[0] * grain * 255);
      img.data[i + 1] = Math.min(255, col[1] * grain * 255);
      img.data[i + 2] = Math.min(255, col[2] * grain * 255);
      img.data[i + 3] = a * 255;
    }
  ctx.putImageData(img, 0, 0);
  if (kind === 'path') {
    for (let i = 0; i < 26; i++) {
      const x = w * between(r, 0.2, 0.8);
      const y = h * between(r, 0.25, 0.75);
      ctx.fillStyle = css([0.5, 0.46, 0.4], 0.55);
      ctx.beginPath();
      ctx.ellipse(x, y, between(r, 1.5, 3.5), between(r, 1, 2.2), 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (kind === 'clover')
    for (let i = 0; i < 70; i++) {
      const x = w * between(r, 0.18, 0.82);
      const y = h * between(r, 0.2, 0.8);
      at(ctx, x, y, r() * 6, () => {
        for (let k = 0; k < 3; k++) {
          ctx.fillStyle = css(pick(r, GREENS), 1, between(r, 1.1, 1.6));
          ctx.beginPath();
          ctx.arc(Math.cos(k * 2.09) * 2.6, Math.sin(k * 2.09) * 2.6, 2.7, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }
}
