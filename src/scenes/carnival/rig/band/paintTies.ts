/**
 * Paints the rest of a band, once per style: the tie at each fork tip (turns of cord with a knot, a
 * riveted metal clamp, or a glowing ring) with its shadow, the band's end looping round behind the
 * fork, the leather pouch (stitched, with a slot and eyelets where the band is sewn in) and the lip of
 * leather that wraps over a loaded balloon; and, shared by all, the running highlight and the twinkle.
 * Every picture is centred on (0, 0) with the band running along +x.
 */

import { css, mixColour } from '../../projlook/palette';
import { COLOUR, shade } from '../../../../utils/colour';
import { EYELET_SHARE, POUCH_TIE, STRIP } from './band.data';
import type { BandStyle } from './band.types';

type Ctx = CanvasRenderingContext2D;

/** Half-sizes of each picture, logical px. */
export const TIE_HALF = { w: 15, h: 19 } as const;
export const TAIL_HALF = { w: 10, h: 9 } as const;
export const CUP_HALF = 34;
export const GLINT_HALF = { w: 16, h: 6 } as const;
export const SPARKLE_HALF = 11;

/** A rounded cord seen across, lit from above. */
function capsule(
  ctx: Ctx,
  x: number,
  y0: number,
  y1: number,
  lean: number,
  w: number,
  c: number,
): void {
  const g = ctx.createLinearGradient(x - w, 0, x + w, 0);
  g.addColorStop(0, css(shade(c, 0.6)));
  g.addColorStop(0.4, css(mixColour(c, 0xffffff, 0.35)));
  g.addColorStop(1, css(shade(c, 0.7)));
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y0);
  ctx.lineTo(x + w / 2, y0);
  ctx.lineTo(x + w / 2 + lean, y1);
  ctx.lineTo(x - w / 2 + lean, y1);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = css(mixColour(COLOUR.ink, c, 0.2), 0.85);
  ctx.stroke();
}

/** The fork tie for `s`, its shadow under it. */
export function paintTie(ctx: Ctx, s: BandStyle): void {
  const h = STRIP.width / 2 + 3;
  ctx.save();
  ctx.fillStyle = css(COLOUR.ink, 0.28);
  ctx.beginPath();
  ctx.ellipse(2.5, 3, 11, h + 1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (s.bind === 'cord') {
    // The band's folded end under the turns, then four turns of cord and a knot with two tails.
    ctx.fillStyle = css(shade(s.main, 0.7));
    ctx.beginPath();
    ctx.roundRect(-9, -h + 2, 18, (h - 2) * 2, 5);
    ctx.fill();
    for (let i = 0; i < 4; i++) capsule(ctx, -6 + i * 4, -h, h, 2.5, 3.6, s.bindColour);
    ctx.fillStyle = css(s.bindColour);
    ctx.strokeStyle = css(mixColour(COLOUR.ink, s.bindColour, 0.2));
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(1, h - 1, 4.2, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(1, h + 1);
    ctx.quadraticCurveTo(-2, h + 6, -6, h + 7);
    ctx.moveTo(2, h + 1);
    ctx.quadraticCurveTo(5, h + 5, 9, h + 6);
    ctx.stroke();
    return;
  }
  if (s.bind === 'clamp') {
    const g = ctx.createLinearGradient(0, -h, 0, h);
    g.addColorStop(0, css(mixColour(s.bindColour, 0xffffff, 0.6)));
    g.addColorStop(0.35, css(s.bindColour));
    g.addColorStop(1, css(shade(s.bindColour, 0.45)));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(-8, -h, 16, h * 2, 4);
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = css(mixColour(COLOUR.ink, s.bindColour, 0.15));
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.strokeStyle = css(shade(s.bindColour, 0.5), 0.8);
    for (const x of [-4.5, 4.5]) {
      ctx.beginPath();
      ctx.moveTo(x, -h + 2);
      ctx.lineTo(x, h - 2);
      ctx.stroke();
    }
    ctx.fillStyle = css(shade(s.bindColour, 0.55));
    ctx.beginPath();
    ctx.arc(0, 0, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = css(0xffffff, 0.85);
    ctx.beginPath();
    ctx.arc(-1, -1, 1.2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // A glowing ring: its back half, a halo, its bright front half.
  ctx.save();
  ctx.shadowColor = css(s.glow, 1);
  ctx.shadowBlur = 7;
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = css(s.bindColour, 0.9);
  ctx.beginPath();
  ctx.ellipse(0, 0, 5, h, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = css(0xffffff, 1);
  ctx.beginPath();
  ctx.ellipse(0, 0, 5, h, 0, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.restore();
}

/** The band's end looping round behind the fork tip (it shows past the fork's far edge). */
export function paintTail(ctx: Ctx, s: BandStyle): void {
  const h = STRIP.width * 0.36;
  const g = ctx.createLinearGradient(0, -h, 0, h);
  g.addColorStop(0, css(mixColour(s.main, 0xffffff, 0.25)));
  g.addColorStop(0.5, css(shade(s.main, 0.8)));
  g.addColorStop(1, css(shade(s.main, 0.45)));
  ctx.beginPath();
  ctx.roundRect(-TAIL_HALF.w + 1, -h, TAIL_HALF.w * 2 - 2, h * 2, h);
  ctx.fillStyle = s.kind === 'chain' ? css(shade(s.main, 0.8)) : g;
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = css(mixColour(COLOUR.ink, s.main, 0.2), 0.9);
  ctx.stroke();
}

/** The pouch's lens of leather (its tips are where the bands are sewn in), as it lies behind the balloon. */
function lens(ctx: Ctx, k: number): void {
  const tx = POUCH_TIE.x;
  const ty = POUCH_TIE.y * k;
  ctx.beginPath();
  ctx.moveTo(tx, -ty);
  ctx.quadraticCurveTo(-38 * k + tx * (1 - k), 0, tx, ty);
  ctx.quadraticCurveTo(18 * k + tx * (1 - k), 0, tx, -ty);
  ctx.closePath();
}

/** The pouch: stitched leather with a slot down its middle and an eyelet at each tip. */
export function paintCup(ctx: Ctx, s: BandStyle): void {
  ctx.save();
  ctx.translate(2.5, 3);
  lens(ctx, 1);
  ctx.fillStyle = css(COLOUR.ink, 0.25);
  ctx.fill();
  ctx.restore();
  lens(ctx, 1);
  const g = ctx.createRadialGradient(6, -8, 2, -6, 0, 34);
  g.addColorStop(0, css(mixColour(s.leather, 0xffffff, 0.35)));
  g.addColorStop(0.55, css(s.leather));
  g.addColorStop(1, css(shade(s.leather, 0.55)));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = css(mixColour(COLOUR.ink, s.leather, 0.2));
  ctx.stroke();
  ctx.save();
  ctx.translate(-3, 0);
  lens(ctx, 0.78);
  ctx.restore();
  ctx.setLineDash([2.6, 2.2]);
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = css(s.stitch, 0.9);
  ctx.stroke();
  ctx.setLineDash([]);
  // The slot and a soft fold either side of it.
  ctx.fillStyle = css(shade(s.leather, 0.3));
  ctx.beginPath();
  ctx.ellipse(-5, 0, 2.2, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = css(shade(s.leather, 0.65), 0.7);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-11, -12);
  ctx.quadraticCurveTo(-14, 0, -11, 12);
  ctx.stroke();
  for (const sy of [-1, 1]) {
    const x = POUCH_TIE.x;
    const y = POUCH_TIE.y * sy * EYELET_SHARE;
    ctx.fillStyle = css(s.bind === 'clamp' ? s.bindColour : 0xc4cad4);
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = css(COLOUR.ink, 0.8);
    ctx.stroke();
    ctx.fillStyle = css(shade(s.leather, 0.3));
    ctx.beginPath();
    ctx.arc(x, y, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The lip of leather that wraps over the back of a loaded balloon (sitting at (15, 0), radius about 21). */
export function paintLip(ctx: Ctx, s: BandStyle): void {
  const cx = 15;
  const a0 = (128 * Math.PI) / 180;
  const a1 = (232 * Math.PI) / 180;
  ctx.beginPath();
  ctx.arc(cx, 0, 24.5, a0, a1);
  ctx.arc(cx, 0, 18.5, a1, a0, true);
  ctx.closePath();
  const g = ctx.createLinearGradient(cx - 25, 0, cx - 15, 0);
  g.addColorStop(0, css(shade(s.leather, 0.6)));
  g.addColorStop(1, css(mixColour(s.leather, 0xffffff, 0.25)));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = css(mixColour(COLOUR.ink, s.leather, 0.2));
  ctx.stroke();
  ctx.setLineDash([2.4, 2]);
  ctx.lineWidth = 1;
  ctx.strokeStyle = css(s.stitch, 0.9);
  ctx.beginPath();
  ctx.arc(cx, 0, 21.5, a0 + 0.08, a1 - 0.08);
  ctx.stroke();
  ctx.setLineDash([]);
}

/** A soft white streak (tinted and added on the band). */
export function paintGlint(ctx: Ctx): void {
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, GLINT_HALF.w);
  g.addColorStop(0, css(0xffffff, 1));
  g.addColorStop(0.35, css(0xffffff, 0.55));
  g.addColorStop(1, css(0xffffff, 0));
  ctx.save();
  ctx.scale(1, GLINT_HALF.h / GLINT_HALF.w);
  ctx.fillStyle = g;
  ctx.fillRect(-GLINT_HALF.w, -GLINT_HALF.w, GLINT_HALF.w * 2, GLINT_HALF.w * 2);
  ctx.restore();
}

/** A four-pointed twinkle with a glow. */
export function paintSparkle(ctx: Ctx): void {
  const r = SPARKLE_HALF - 1;
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, css(0xffffff, 0.7));
  g.addColorStop(1, css(0xffffff, 0));
  ctx.fillStyle = g;
  ctx.fillRect(-r, -r, r * 2, r * 2);
  ctx.fillStyle = css(0xffffff, 1);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const d = i % 2 === 0 ? r : r * 0.22;
    ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d);
  }
  ctx.closePath();
  ctx.fill();
}
