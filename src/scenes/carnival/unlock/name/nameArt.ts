/**
 * Draws a launcher's name once, into one canvas texture (never one Phaser Text per letter), in the
 * game's own lettering: upper case Fredoka 700; each letter tilted and bounced in turn; a thick Ink
 * outline round the letter and its block extrusion; the extrusion in a dark shade of the tier's
 * colour; a face from Cloud at the top to the tier's colour (the rainbow for the Ultimate); a gloss;
 * a swoosh under it or a crown over its first letter by tier. Rules are `nameRules.ts`'s.
 */

import type Phaser from 'phaser';

import { FONT_FAMILY } from '../../../../utils/typography';
import { FACE_TOP, GLINT, NAME, RAINBOW } from './name.data';
import {
  flourishOf,
  fitName,
  letterPad,
  placeLetters,
  wordBox,
  type LetterSpot,
  type Measure,
  type NameFit,
} from './nameRules';

/** A baked name: its texture, its size in logical px, and where the word's centre is in it. */
export interface BakedName {
  readonly key: string;
  readonly w: number;
  readonly h: number;
  readonly ox: number;
  readonly oy: number;
  /** The word's bottom edge, from its centre (where a chip hangs under it). */
  readonly bottom: number;
}

const EXTRUDE_STEPS = 6;

function font(px: number): string {
  return `700 ${px}px ${FONT_FAMILY}`;
}

let measureCtx: CanvasRenderingContext2D | null = null;
/** Measures with a canvas, in the lettering's font. */
export const canvasMeasure: Measure = (text, px) => {
  measureCtx ??= document.createElement('canvas').getContext('2d');
  if (!measureCtx) return px * 0.6 * text.length;
  measureCtx.font = font(px);
  return measureCtx.measureText(text).width;
};

/** `hex` (#RRGGBB) times `f`, as CSS. */
function darker(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16);
  const c = (s: number): number => Math.min(255, Math.floor(((n >> s) & 0xff) * f));
  return `rgb(${c(16)},${c(8)},${c(0)})`;
}

/** Runs `draw` with the context moved to letter `s` (its cap box's centre at the origin), `d` px a logical px. */
function atLetter(
  ctx: CanvasRenderingContext2D,
  s: LetterSpot,
  o: { x: number; y: number },
  d: number,
  draw: () => void,
): void {
  ctx.save();
  ctx.translate((s.x + o.x) * d, (s.y + o.y) * d);
  ctx.rotate(s.rot);
  ctx.scale(d, d);
  draw();
  ctx.restore();
}

/** One letter's face with its gloss, on its own small canvas (so the gloss stays inside the letter). */
function faceCanvas(ch: string, fit: NameFit, colour: string, d: number): HTMLCanvasElement {
  const px = fit.px;
  const w = Math.ceil((canvasMeasure(ch, px) + fit.cap) * d);
  const h = Math.ceil(fit.cap * 2 * d);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.scale(d, d);
  const cx = w / d / 2;
  const base = h / d / 2 + fit.cap / 2;
  const g = ctx.createLinearGradient(0, base - fit.cap, 0, base);
  g.addColorStop(0, FACE_TOP);
  g.addColorStop(0.55, colour);
  g.addColorStop(1, darker(colour, 0.78));
  ctx.font = font(px);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = g;
  ctx.fillText(ch, cx, base);
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = `rgba(255,255,255,${NAME.glossAlpha})`;
  ctx.beginPath();
  ctx.ellipse(
    cx - fit.cap * 0.18,
    base - fit.cap * 0.78,
    fit.cap * 0.16,
    fit.cap * 0.09,
    -0.5,
    0,
    Math.PI * 2,
  );
  ctx.fill();
  return c;
}

/** Bakes `name` for tier `rank` in `colour` (CSS hex) for a view `viewWidth` wide; the texture is `key`. */
export function bakeName(
  scene: Phaser.Scene,
  key: string,
  name: string,
  rank: number,
  colour: string,
  viewWidth: number,
  portrait: boolean,
  d: number,
): BakedName {
  const fit = fitName(name, canvasMeasure, viewWidth, portrait);
  const spots = placeLetters(fit, canvasMeasure);
  const box = wordBox(fit, spots, canvasMeasure);
  const fl = flourishOf(rank);
  const p = letterPad(fit.cap);
  const top = box.top - (fl.crown ? GLINT.crownCap * fit.cap : 0) - 4;
  const bottom = box.bottom + (fl.swoosh ? GLINT.swooshCap * fit.cap * 2 : 0) + 4;
  const left = box.left - 4;
  const right = box.right + 4;
  const W = right - left;
  const H = bottom - top;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(W * d);
  canvas.height = Math.ceil(H * d);
  const ctx = canvas.getContext('2d');
  const o = { x: -left, y: -top };
  if (ctx) {
    const base = fit.cap / 2;
    ctx.font = font(fit.px);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.lineJoin = 'round';
    const tint = (s: LetterSpot): string =>
      fl.crown ? (RAINBOW[s.index % RAINBOW.length] ?? colour) : colour;
    // 1. The Ink: round the letter and every step of its extrusion, so the block is outlined whole.
    for (const s of spots)
      atLetter(ctx, s, o, d, () => {
        ctx.font = font(fit.px);
        ctx.strokeStyle = '#1F2138';
        ctx.fillStyle = '#1F2138';
        ctx.lineWidth = p.pad * 2;
        for (let k = 0; k <= EXTRUDE_STEPS; k++) {
          const f = k / EXTRUDE_STEPS;
          ctx.strokeText(s.ch, p.ex * f, base + p.ey * f);
        }
      });
    if (fl.swoosh) swoosh(ctx, fit, spots, o, d, colour);
    // 2. The extrusion, back to front, in the tier's dark shade.
    for (const s of spots)
      atLetter(ctx, s, o, d, () => {
        ctx.font = font(fit.px);
        ctx.fillStyle = darker(tint(s), 0.55);
        for (let k = EXTRUDE_STEPS; k >= 1; k--) {
          const f = k / EXTRUDE_STEPS;
          ctx.fillText(s.ch, p.ex * f, base + p.ey * f);
        }
      });
    // 3. The faces, each with its gloss.
    for (const s of spots) {
      const face = faceCanvas(s.ch, fit, tint(s), d);
      atLetter(ctx, s, o, d, () =>
        ctx.drawImage(
          face,
          -face.width / d / 2,
          -face.height / d / 2,
          face.width / d,
          face.height / d,
        ),
      );
    }
    const first = spots[0];
    if (fl.crown && first) crown(ctx, fit, first, o, d);
  }
  if (scene.textures.exists(key)) scene.textures.remove(key);
  scene.textures.addCanvas(key, canvas);
  return {
    key,
    w: W,
    h: H,
    ox: -left,
    oy: -top,
    bottom: box.bottom + (fl.swoosh ? GLINT.swooshCap * fit.cap * 2 : 0),
  };
}

/** A swoosh under the last line, Ink then the tier's colour. */
function swoosh(
  ctx: CanvasRenderingContext2D,
  fit: NameFit,
  spots: readonly LetterSpot[],
  o: { x: number; y: number },
  d: number,
  colour: string,
): void {
  const lastY = Math.max(...spots.map((s) => s.y));
  const xs = spots.map((s) => s.x);
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  const y = lastY + fit.cap * 0.78;
  const t = GLINT.swooshCap * fit.cap;
  const path = (): void => {
    ctx.beginPath();
    ctx.moveTo((x0 + o.x) * d, (y + o.y - t * 0.6) * d);
    ctx.quadraticCurveTo(
      ((x0 + x1) / 2 + o.x) * d,
      (y + o.y + t * 1.2) * d,
      (x1 + o.x + t) * d,
      (y + o.y - t * 1.4) * d,
    );
  };
  ctx.lineCap = 'round';
  path();
  ctx.strokeStyle = '#1F2138';
  ctx.lineWidth = (t + fit.cap * NAME.outlineCap * 1.2) * d;
  ctx.stroke();
  path();
  ctx.strokeStyle = colour;
  ctx.lineWidth = t * d;
  ctx.stroke();
}

/** A gold crown over the first letter. */
function crown(
  ctx: CanvasRenderingContext2D,
  fit: NameFit,
  s: LetterSpot,
  o: { x: number; y: number },
  d: number,
): void {
  const h = GLINT.crownCap * fit.cap;
  const w = h * 1.3;
  atLetter(ctx, s, o, d, () => {
    const y0 = -fit.cap / 2 - fit.cap * 0.12;
    ctx.beginPath();
    ctx.moveTo(-w / 2, y0);
    ctx.lineTo(-w / 2, y0 - h * 0.75);
    ctx.lineTo(-w / 4, y0 - h * 0.4);
    ctx.lineTo(0, y0 - h);
    ctx.lineTo(w / 4, y0 - h * 0.4);
    ctx.lineTo(w / 2, y0 - h * 0.75);
    ctx.lineTo(w / 2, y0);
    ctx.closePath();
    ctx.lineJoin = 'round';
    ctx.lineWidth = fit.cap * 0.1;
    ctx.strokeStyle = '#1F2138';
    ctx.stroke();
    ctx.fillStyle = '#FFC93C';
    ctx.fill();
    ctx.fillStyle = '#FF6BA8';
    ctx.beginPath();
    ctx.arc(0, y0 - h * 0.3, h * 0.1, 0, Math.PI * 2);
    ctx.fill();
  });
}
