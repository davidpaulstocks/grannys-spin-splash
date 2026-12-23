/**
 * Paints a band's strip into a canvas, once per style: a tapered band from its fork end (left) to its
 * far end (right), shaded as a rounded cord (a dark lower edge, a soft highlight line), with the
 * kind's own surface: fibres in rubber, stripes in candy, herringbone in braid, twisted plies in rope,
 * gold links in chain, a white-hot core in energy, frost in ice, bubbles in slime.
 */

import { css, mixColour } from '../../projlook/palette';
import { COLOUR, shade } from '../../../../utils/colour';
import { STRIP } from './band.data';
import { taperAt } from './bandShape';
import type { BandStyle } from './band.types';

type Ctx = CanvasRenderingContext2D;

const L = STRIP.length;
const X0 = -L / 2;
/** Half the strip's width at `u` px from the fork end. */
const half = (u: number): number => (STRIP.width * taperAt(u)) / 2;

/** A small seeded random source, so a bake always paints the same band. */
function seeded(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** The strip's outline, `grow` px outside its edge. */
function outline(ctx: Ctx, grow = 0): void {
  ctx.beginPath();
  ctx.moveTo(X0, -half(0) - grow);
  ctx.lineTo(X0 + L, -half(L) - grow);
  ctx.lineTo(X0 + L, half(L) + grow);
  ctx.lineTo(X0, half(0) + grow);
  ctx.arc(X0, 0, half(0) + grow, Math.PI / 2, (3 * Math.PI) / 2);
  ctx.closePath();
}

/** Fills the lengthwise band between `f0` and `f1` (-1 top edge, 1 bottom edge). */
function lane(ctx: Ctx, f0: number, f1: number, fill: string): void {
  ctx.beginPath();
  ctx.moveTo(X0, half(0) * f0);
  ctx.lineTo(X0 + L, half(L) * f0);
  ctx.lineTo(X0 + L, half(L) * f1);
  ctx.lineTo(X0, half(0) * f1);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

/** A cord's roundness: a darker underside, a darker lower rim and a soft highlight line near the top. */
function roundness(ctx: Ctx, main: number, gloss: number, dark = 1): void {
  lane(ctx, 0.15, 1, css(shade(main, 0.72), 0.55 * dark));
  lane(ctx, 0.62, 1, css(shade(main, 0.5), 0.6 * dark));
  lane(ctx, -1, -0.7, css(shade(main, 0.8), 0.45 * dark));
  ctx.save();
  ctx.shadowColor = css(0xffffff, 0.8 * gloss);
  ctx.shadowBlur = 3;
  lane(ctx, -0.52, -0.3, css(mixColour(main, 0xffffff, 0.7), 0.55 * gloss));
  ctx.restore();
  lane(ctx, -0.46, -0.38, css(0xffffff, 0.5 * gloss));
}

/** Lines slanting across the strip every `pitch` px, `slant` px of lean from edge to edge. */
function slants(ctx: Ctx, pitch: number, slant: number, width: number, colour: string): void {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.beginPath();
  for (let x = X0 - slant; x < X0 + L + slant; x += pitch) {
    ctx.moveTo(x, -STRIP.width / 2);
    ctx.lineTo(x + slant, STRIP.width / 2);
  }
  ctx.stroke();
}

function rubber(ctx: Ctx, s: BandStyle, rnd: () => number): void {
  ctx.fillStyle = css(s.main);
  ctx.fillRect(X0 - 20, -STRIP.width, L + 40, STRIP.width * 2);
  // Fine fibres along the band and a faint cross weave: rubber, not plastic.
  for (let i = 0; i < 260; i++) {
    const u = rnd() * L;
    const f = (rnd() * 2 - 1) * 0.85;
    ctx.strokeStyle = css(rnd() < 0.5 ? 0xffffff : COLOUR.ink, 0.06 + 0.06 * rnd());
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(X0 + u, half(u) * f);
    ctx.lineTo(X0 + u + 6 + rnd() * 14, half(u) * f);
    ctx.stroke();
  }
  slants(ctx, 6, 9, 0.7, css(COLOUR.ink, 0.07));
  roundness(ctx, s.main, 0.75);
}

function candy(ctx: Ctx, s: BandStyle): void {
  ctx.fillStyle = css(s.main);
  ctx.fillRect(X0 - 20, -STRIP.width, L + 40, STRIP.width * 2);
  slants(ctx, 16, 14, 5, css(s.accent, 0.6));
  slants(ctx, 16, 14, 1, css(0xffffff, 0.25));
  roundness(ctx, s.main, 1);
  lane(ctx, 0.3, 0.42, css(0xffffff, 0.18));
}

/** Herringbone strands of two colours, each shaded as a round strand with a dark seam between. */
function braid(ctx: Ctx, s: BandStyle): void {
  const pitch = 9;
  ctx.fillStyle = css(shade(s.main, 0.6));
  ctx.fillRect(X0 - 20, -STRIP.width, L + 40, STRIP.width * 2);
  let n = 0;
  for (let x = X0 - pitch; x < X0 + L + pitch; x += pitch, n++) {
    for (const side of [-1, 1]) {
      const c = (n + (side > 0 ? 1 : 0)) % 2 === 0 ? s.main : s.accent;
      const y0 = side < 0 ? -STRIP.width / 2 : 0;
      const g = ctx.createLinearGradient(x, y0, x + pitch, y0 + STRIP.width / 2);
      g.addColorStop(0, css(shade(c, 0.85)));
      g.addColorStop(0.45, css(mixColour(c, 0xffffff, 0.35)));
      g.addColorStop(1, css(shade(c, 0.8)));
      ctx.fillStyle = g;
      ctx.beginPath();
      const lean = side < 0 ? pitch * 0.9 : -pitch * 0.9;
      ctx.moveTo(x + 0.8, y0 + (side < 0 ? 0 : STRIP.width / 2));
      ctx.lineTo(x + pitch - 0.8, y0 + (side < 0 ? 0 : STRIP.width / 2));
      ctx.lineTo(x + pitch - 0.8 + lean, y0 + (side < 0 ? STRIP.width / 2 : 0));
      ctx.lineTo(x + 0.8 + lean, y0 + (side < 0 ? STRIP.width / 2 : 0));
      ctx.closePath();
      ctx.fill();
    }
  }
  roundness(ctx, s.main, 0.7, 0.6);
}

/** Twisted plies: lozenges leaning one way, each lit on its upper side. */
function rope(ctx: Ctx, s: BandStyle): void {
  const pitch = 8;
  ctx.fillStyle = css(shade(s.main, 0.5));
  ctx.fillRect(X0 - 20, -STRIP.width, L + 40, STRIP.width * 2);
  let n = 0;
  for (let x = X0 - 20; x < X0 + L + 20; x += pitch, n++) {
    const c = n % 3 === 2 ? mixColour(s.main, s.accent, 0.45) : s.main;
    const g = ctx.createLinearGradient(x, -STRIP.width / 2, x + 10, STRIP.width / 2);
    g.addColorStop(0, css(mixColour(c, 0xffffff, 0.45)));
    g.addColorStop(0.5, css(c));
    g.addColorStop(1, css(shade(c, 0.6)));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x + 6, 0, pitch * 0.62, STRIP.width * 0.72, -0.62, 0, Math.PI * 2);
    ctx.fill();
  }
  slants(ctx, pitch, 13, 0.8, css(COLOUR.ink, 0.35));
  roundness(ctx, s.main, 0.4);
}

/** Gold links: a face-on oval, then one seen edge-on, along the band. */
function chain(ctx: Ctx, s: BandStyle): void {
  const pitch = 13;
  const gold = (x0: number, x1: number): CanvasGradient => {
    const g = ctx.createLinearGradient(x0, -STRIP.width / 2, x1, STRIP.width / 2);
    g.addColorStop(0, css(mixColour(s.main, 0xffffff, 0.6)));
    g.addColorStop(0.45, css(s.main));
    g.addColorStop(1, css(shade(s.main, 0.5)));
    return g;
  };
  let n = 0;
  for (let x = X0 + 4; x < X0 + L + pitch; x += pitch, n++) {
    const h = half(x - X0) * 0.92;
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = css(shade(s.main, 0.32));
    if (n % 2 === 0) {
      ctx.beginPath();
      ctx.ellipse(x, 0, pitch * 0.72, h, 0, 0, Math.PI * 2);
      ctx.fillStyle = gold(x - 8, x + 8);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(x, 0, pitch * 0.3, h * 0.48, 0, 0, Math.PI * 2);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.roundRect(x - pitch * 0.8, -h * 0.28, pitch * 1.6, h * 0.56, h * 0.28);
      ctx.fillStyle = gold(x - 6, x + 6);
      ctx.fill();
      ctx.stroke();
    }
  }
}

function energy(ctx: Ctx, s: BandStyle): void {
  ctx.save();
  ctx.shadowColor = css(s.glow, 0.9);
  ctx.shadowBlur = 6;
  outline(ctx, -1);
  ctx.fillStyle = css(s.main, 0.9);
  ctx.fill();
  ctx.restore();
  slants(ctx, 11, 18, 1.4, css(s.glow, 0.35));
  lane(ctx, 0.35, 1, css(shade(s.main, 0.7), 0.5));
  ctx.save();
  ctx.shadowColor = css(s.glow, 1);
  ctx.shadowBlur = 5;
  lane(ctx, -0.32, 0.18, css(s.glow, 0.95));
  ctx.restore();
  lane(ctx, -0.16, 0.04, css(0xffffff, 1));
}

function ice(ctx: Ctx, s: BandStyle, rnd: () => number): void {
  ctx.fillStyle = css(mixColour(s.main, 0xffffff, 0.15));
  ctx.fillRect(X0 - 20, -STRIP.width, L + 40, STRIP.width * 2);
  roundness(ctx, s.main, 1, 0.7);
  for (let i = 0; i < 180; i++) {
    const u = rnd() * L;
    ctx.fillStyle = css(0xffffff, 0.25 + 0.5 * rnd());
    ctx.beginPath();
    ctx.arc(X0 + u, half(u) * (rnd() * 1.6 - 0.8), 0.5 + rnd() * 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  slants(ctx, 23, -10, 0.8, css(0xffffff, 0.35));
}

function slime(ctx: Ctx, s: BandStyle, rnd: () => number): void {
  ctx.fillStyle = css(s.main);
  ctx.fillRect(X0 - 20, -STRIP.width, L + 40, STRIP.width * 2);
  for (let i = 0; i < 70; i++) {
    const u = rnd() * L;
    const r = 1 + rnd() * 2.6;
    const y = half(u) * (rnd() * 1.2 - 0.6);
    ctx.fillStyle = css(mixColour(s.main, s.accent, 0.6), 0.6);
    ctx.beginPath();
    ctx.arc(X0 + u, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = css(0xffffff, 0.6);
    ctx.beginPath();
    ctx.arc(X0 + u - r * 0.35, y - r * 0.35, r * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  roundness(ctx, s.main, 1.2);
}

/** The whole strip for `s`, centred on (0, 0): its fork end at the left. */
export function paintStrip(ctx: Ctx, s: BandStyle): void {
  const rnd = seeded(s.main ^ (s.accent << 3));
  ctx.save();
  if (s.kind !== 'chain' && s.kind !== 'energy') {
    // A soft contact shadow just below, so the band sits on the scene rather than floating over it.
    outline(ctx, 0.5);
    ctx.fillStyle = css(COLOUR.ink, 0.22);
    ctx.translate(0, 1.6);
    ctx.fill();
    ctx.translate(0, -1.6);
  }
  outline(ctx);
  ctx.clip();
  const paint = { rubber, candy, braid, rope, chain, energy, ice, slime }[s.kind];
  paint(ctx, s, rnd);
  ctx.restore();
  if (s.kind === 'chain') return;
  outline(ctx, -0.6);
  ctx.lineWidth = s.kind === 'energy' ? 0.8 : 1.6;
  ctx.strokeStyle = css(mixColour(COLOUR.ink, s.main, 0.25), s.kind === 'energy' ? 0.4 : 0.9);
  ctx.stroke();
}
