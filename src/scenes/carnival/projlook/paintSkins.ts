/**
 * What a skin sets inside the glass (painted once, when the bomb is baked): an aurora's wash of
 * colours or a macaron's cream and frills over the body, then a glowing core, gold leaf and twinkles.
 * Everything here is drawn inside the body's clip.
 */

import type { CoreId, LookSpec, Palette } from './look.types';
import { css, fromHsl, mixColour, toHsl } from './palette';

type Ctx = CanvasRenderingContext2D;

/** The body's main bulb in canvas units, and how much detail is worth drawing. */
export interface Bulb {
  readonly cx: number;
  readonly cy: number;
  readonly rx: number;
  readonly ry: number;
  readonly r: number;
  readonly detail: number;
}

const GOLD = 0xffc93c;
const GOLD_PALE = 0xfff0b0;
const FLAME = 0xff8a3d;
const ICE = 0xbfefff;
const WHITE = 0xffffff;
const TURN = Math.PI * 2;

/** A small fixed sequence, so a skin's flecks sit in the same places every time it is baked. */
function seeded(seed: number): () => number {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function glow(ctx: Ctx, x: number, y: number, rad: number, colour: number, alpha: number): void {
  const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
  g.addColorStop(0, css(colour, alpha));
  g.addColorStop(1, css(colour, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
}

/** The colours of the glass itself, over the plain body: an aurora's sweep of hues, or a macaron's cream between its shells. */
export function paintGlassTint(ctx: Ctx, look: LookSpec, b: Bulb): void {
  const P = look.palette;
  if (look.skin.glass === 'aurora') {
    const { h, s, l } = toHsl(P.body);
    const g = ctx.createLinearGradient(
      b.cx - b.rx,
      b.cy - b.ry * 0.45,
      b.cx + b.rx,
      b.cy + b.ry * 0.45,
    );
    g.addColorStop(0, css(fromHsl(h - 62, Math.min(0.8, s + 0.1), l), 0.72));
    g.addColorStop(0.38, css(P.body, 0.05));
    g.addColorStop(
      0.7,
      css(fromHsl(h + 68, Math.min(0.8, s + 0.1), Math.min(0.7, l + 0.06)), 0.62),
    );
    g.addColorStop(1, css(P.accent, 0.7));
    ctx.fillStyle = g;
    ctx.fillRect(b.cx - b.r * 4, b.cy - b.r * 4, b.r * 8, b.r * 8);
    // A pearly band lying across it.
    ctx.beginPath();
    ctx.moveTo(b.cx - b.rx * 0.9, b.cy + b.ry * 0.5);
    ctx.quadraticCurveTo(b.cx, b.cy - b.ry * 0.25, b.cx + b.rx * 0.9, b.cy + b.ry * 0.1);
    ctx.strokeStyle = css(P.glint, 0.2);
    ctx.lineWidth = b.r * 0.3;
    ctx.stroke();
  }
  if (look.skin.glass === 'macaron') {
    // Two shells and the cream between them, across the flight; the shells' frilled feet meet the cream.
    const half = b.r * 0.19;
    const cream = mixColour(P.accent, WHITE, 0.5);
    ctx.fillStyle = css(cream, 0.96);
    ctx.fillRect(b.cx - half, b.cy - b.r * 2, half * 2, b.r * 4);
    ctx.fillStyle = css(mixColour(P.accent, WHITE, 0.78), 0.9);
    ctx.fillRect(b.cx - half * 0.4, b.cy - b.r * 2, half * 0.5, b.r * 4);
    const foot = b.r * 0.085;
    for (const side of [-1, 1]) {
      for (let y = -b.ry; y <= b.ry; y += foot * 1.7) {
        ctx.beginPath();
        ctx.arc(b.cx + side * (half + foot * 0.2), b.cy + y, foot, 0, TURN);
        ctx.fillStyle = css(P.light, 0.95);
        ctx.fill();
        ctx.strokeStyle = css(P.deep, 0.45);
        ctx.lineWidth = b.r * 0.02;
        ctx.stroke();
      }
    }
  }
}

/** A flame trailing behind the nose: three licks, hot in the middle. */
function flame(ctx: Ctx, x: number, y: number, s: number): void {
  const lick = (k: number, shift: number, colour: number): void => {
    const q = s * k;
    const cx = x + shift * s;
    ctx.beginPath();
    ctx.moveTo(cx + 0.55 * q, y);
    ctx.bezierCurveTo(
      cx + 0.55 * q,
      y - 0.62 * q,
      cx - 0.3 * q,
      y - 0.66 * q,
      cx - 1.25 * q,
      y - 0.1 * q,
    );
    ctx.bezierCurveTo(
      cx - 0.7 * q,
      y + 0.08 * q,
      cx - 0.5 * q,
      y + 0.3 * q,
      cx - 0.95 * q,
      y + 0.52 * q,
    );
    ctx.bezierCurveTo(cx - 0.1 * q, y + 0.74 * q, cx + 0.55 * q, y + 0.5 * q, cx + 0.55 * q, y);
    ctx.closePath();
    ctx.fillStyle = css(colour, 0.96);
    ctx.fill();
  };
  lick(1, 0, FLAME);
  lick(0.66, 0.12, GOLD);
  lick(0.34, 0.2, GOLD_PALE);
}

/** An ice crystal: six barbed spokes. */
function ice(ctx: Ctx, x: number, y: number, s: number): void {
  const draw = (width: number, colour: string): void => {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TURN + 0.26;
      const ux = Math.cos(a);
      const uy = Math.sin(a);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + ux * s, y + uy * s);
      for (const side of [-1, 1]) {
        const ba = a + side * 1.05;
        ctx.moveTo(x + ux * s * 0.58, y + uy * s * 0.58);
        ctx.lineTo(
          x + ux * s * 0.58 + Math.cos(ba) * s * 0.3,
          y + uy * s * 0.58 + Math.sin(ba) * s * 0.3,
        );
      }
      ctx.stroke();
    }
  };
  draw(s * 0.26, css(0x4aa8d8, 0.55));
  draw(s * 0.13, css(WHITE, 0.98));
  ctx.beginPath();
  ctx.arc(x, y, s * 0.16, 0, TURN);
  ctx.fillStyle = css(ICE, 1);
  ctx.fill();
}

/** A filled polygon from unit points about (x, y). */
function poly(
  ctx: Ctx,
  x: number,
  y: number,
  s: number,
  flat: readonly number[],
  fill: string,
): void {
  ctx.beginPath();
  for (let i = 0; i + 1 < flat.length; i += 2) {
    const px = x + (flat[i] as number) * s;
    const py = y + (flat[i + 1] as number) * s;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

const BOLT = [1.05, -0.18, 0.08, -0.2, 0.42, -0.9, -1.05, 0.22, -0.08, 0.2, -0.46, 0.9];

/** A five-pointed star's points, a unit across. */
function starPoints(): number[] {
  const out: number[] = [];
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * TURN - Math.PI / 2;
    const rad = k % 2 === 0 ? 1 : 0.46;
    out.push(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  return out;
}

/** The glowing thing at the heart of a cored skin. */
function core(ctx: Ctx, kind: CoreId, P: Palette, b: Bulb): void {
  const s = Math.min(b.rx, b.ry) * 0.5;
  const x = b.cx - b.rx * 0.06;
  const y = b.cy + b.ry * 0.04;
  const halo = kind === 'flame' ? FLAME : kind === 'ice' ? ICE : kind === 'swirl' ? P.glint : GOLD;
  glow(ctx, x, y, s * 1.7, halo, 0.6);
  if (kind === 'flame') flame(ctx, x + s * 0.2, y, s * 0.9);
  else if (kind === 'ice') ice(ctx, x, y, s * 0.95);
  else if (kind === 'bolt') {
    poly(ctx, x, y, s * 1.06, BOLT, css(0xd9951a, 0.9));
    poly(ctx, x, y, s * 0.9, BOLT, css(GOLD, 1));
    poly(ctx, x, y - s * 0.04, s * 0.5, BOLT, css(GOLD_PALE, 0.95));
  } else if (kind === 'star') {
    const pts = starPoints();
    poly(ctx, x, y, s * 1.02, pts, css(0xd9951a, 0.9));
    poly(ctx, x, y, s * 0.88, pts, css(GOLD, 1));
    poly(ctx, x - s * 0.1, y - s * 0.12, s * 0.42, pts, css(GOLD_PALE, 0.95));
  } else {
    // A whirl of the water itself.
    ctx.beginPath();
    for (let i = 0; i <= 44; i++) {
      const t = i / 44;
      const a = t * TURN * 1.7;
      const rad = s * (0.12 + 0.88 * t);
      const px = x + Math.cos(a) * rad;
      const py = y + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = css(P.glint, 0.9);
    ctx.lineWidth = s * 0.2;
    ctx.stroke();
  }
}

/** Gold leaf adrift in the water: small bright rhombs, kept clear of the highlight. */
function flecks(ctx: Ctx, b: Bulb, seed: number): void {
  const rnd = seeded(seed);
  const want = b.detail >= 2 ? 11 : b.detail === 1 ? 7 : 4;
  let made = 0;
  for (let tries = 0; tries < 60 && made < want; tries++) {
    const a = rnd() * TURN;
    const d = 0.18 + rnd() * 0.56;
    const u = Math.cos(a) * d;
    const v = Math.sin(a) * d;
    const size = b.r * (0.055 + rnd() * 0.05) * (b.detail < 1 ? 1.5 : 1);
    const turn = rnd() * TURN;
    // The upper-front is the highlight's.
    if (u - v > 0.55) continue;
    made++;
    ctx.save();
    ctx.translate(b.cx + u * b.rx, b.cy + v * b.ry);
    ctx.rotate(turn);
    poly(ctx, 0, 0, size, [1, 0, 0, 0.55, -1, 0, 0, -0.55], css(0xc98a1a, 0.9));
    poly(ctx, 0, 0, size * 0.82, [1, 0, 0, 0.55, -1, 0, 0, -0.55], css(GOLD, 1));
    poly(ctx, 0, 0, size * 0.82, [1, 0, 0, -0.55, -1, 0], css(GOLD_PALE, 0.9));
    ctx.restore();
  }
}

/** A four-pointed twinkle with a soft halo. */
function twinkle(ctx: Ctx, x: number, y: number, q: number): void {
  glow(ctx, x, y, q * 1.25, WHITE, 0.5);
  poly(
    ctx,
    x,
    y,
    q,
    [1, 0, 0.16, 0.16, 0, 1, -0.16, 0.16, -1, 0, -0.16, -0.16, 0, -1, 0.16, -0.16],
    css(WHITE, 0.97),
  );
}

/** The layers set in the water, under the highlight: the core, the gold leaf, the twinkles. */
export function paintInside(ctx: Ctx, look: LookSpec, b: Bulb): void {
  const skin = look.skin;
  if (skin.core) core(ctx, look.core, look.palette, b);
  if (skin.flecks) flecks(ctx, b, look.gunId.length + 7);
  if (!skin.sparkles) return;
  const spots: readonly (readonly [number, number, number])[] = [
    [-0.46, 0.14, 0.24],
    [0.2, 0.5, 0.15],
    [0.5, 0.08, 0.11],
  ];
  spots.slice(0, b.detail < 1 ? 2 : 3).forEach(([u, v, q]) => {
    twinkle(ctx, b.cx + u * b.rx, b.cy + v * b.ry, b.r * q * (b.detail < 1 ? 1.25 : 1));
  });
}
