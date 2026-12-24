/**
 * The bold sticker style, reusable by any screen (the in-play stickers today; end-of-boss cards and
 * toasts later): a die-cut sticker is a saturated face with an airbrushed gloss, a thick cream die-cut
 * border with a navy edge, and under it a solid extruded slab in a deep shade of the face, offset down
 * and to the left like a sign cut from thick card. Drawn into a Graphics that the caller bakes
 * (`utils/bake.ts`), so it costs one quad a frame. Shapes come from `stickerShapes.ts`.
 * docs/CARNIVAL_LEGIBILITY_2026-12-24.md ("Stickers, the bold style").
 */

import type Phaser from 'phaser';

import { COLOUR, shade } from '../../utils/colour';
import {
  circleOutline,
  gradientSteps,
  mixColour,
  shift,
  starPoints,
  type Outline,
  type Pt,
} from './stickerShapes';

type G = Phaser.GameObjects.Graphics;

/** The style's cream (the die-cut border and the letters). */
export const STICKER_CREAM = 0xfff4d6;
/** A deep berry made from the palette (Granny Pink well into Ink), for slabs and word plates. */
export const STICKER_BERRY = mixColour(COLOUR.grannyPink, COLOUR.ink, 0.42);
/** A hot pink a little hotter than Granny Pink, for word plates. */
export const STICKER_HOT = mixColour(COLOUR.grannyPink, 0xd62d7a, 0.5);

export interface SlabLook {
  /** The face's colour (its darkest, outer tone). */
  readonly face: number;
  /** The gloss the face's gradient rises to (default: the face lifted towards cream). */
  readonly glow?: number;
  /** The slab's colour (default: a deep shade of the face). */
  readonly slab?: number;
  /** The die-cut border's width, px (default 9). */
  readonly border?: number;
  /** The border's colour (default cream). */
  readonly borderColour?: number;
  /** How far the slab reaches down and left, px (default 11). */
  readonly depth?: number;
  /** Faint sun rays across the face from its middle (default none). */
  readonly rays?: number;
}

/** Fills `outline` grown by `grow` in `colour`, with an ink edge `edge` px wide outside it. */
export function inked(g: G, outline: Outline, colour: number, grow = 0, edge = 3.5): void {
  g.fillStyle(COLOUR.ink, 1).fillPoints(outline(grow + edge), true);
  g.fillStyle(colour, 1).fillPoints(outline(grow), true);
}

/**
 * Fills `outline` with an airbrushed gradient from `from` at its edge to `to`, the light pooling up
 * and to the left; `size` is the shape's rough radius (how far the bands shrink and drift).
 */
export function glossFill(g: G, outline: Outline, from: number, to: number, size: number): void {
  for (const s of gradientSteps(from, to, 7)) {
    const d = -s.drift * size;
    g.fillStyle(s.colour, 1).fillPoints(shift(outline(-s.shrink * size), d, d), true);
  }
}

/** A bright gloss highlight: a soft white oval and a dot, up and to the left of (cx, cy). */
export function shineSpot(g: G, cx: number, cy: number, size: number): void {
  g.fillStyle(0xffffff, 0.45).fillEllipse(
    cx - size * 0.32,
    cy - size * 0.42,
    size * 0.7,
    size * 0.26,
  );
  g.fillStyle(0xffffff, 0.9).fillEllipse(
    cx - size * 0.4,
    cy - size * 0.44,
    size * 0.3,
    size * 0.12,
  );
  g.fillStyle(0xffffff, 0.95).fillCircle(cx - size * 0.05, cy - size * 0.5, size * 0.05);
}

/** A four-pointed sparkle star with a navy edge, `r` px. */
export function sparkle(g: G, x: number, y: number, r: number, colour = 0xffffff): void {
  g.fillStyle(COLOUR.ink, 1).fillPoints(starPoints(r + 3.5, 0.36, 4, x, y), true);
  g.fillStyle(colour, 1).fillPoints(starPoints(r, 0.28, 4, x, y), true);
}

/** Sun rays from (0, 0) out to `r`: `n` alternating wedges in `colour`. */
export function sunburst(g: G, r: number, n: number, colour: number, alpha = 1): void {
  g.fillStyle(colour, alpha);
  for (let i = 0; i < n; i += 2) {
    const a0 = (i / n) * Math.PI * 2;
    const a1 = ((i + 1) / n) * Math.PI * 2;
    g.slice(0, 0, r, a0, a1, false).fillPath();
  }
}

/**
 * The die-cut sticker: the extruded slab (down and to the left), the cream border with a navy edge,
 * then the glossy face. The caller draws the icon or the words over it.
 */
export function slabSticker(g: G, outline: Outline, look: SlabLook): void {
  const border = look.border ?? 9;
  const depth = look.depth ?? 11;
  const slab = look.slab ?? shade(look.face, 0.55);
  const glow = look.glow ?? mixColour(look.face, STICKER_CREAM, 0.32);
  const edge = 3.5;
  // The extruded block: navy-edged steps of the slab's colour, so its sides read as solid card.
  for (let t = depth; t > 0; t -= 2) {
    g.fillStyle(COLOUR.ink, 1).fillPoints(shift(outline(border + edge), -t * 0.55, t), true);
  }
  for (let t = depth - 1; t > 0; t -= 2) {
    g.fillStyle(slab, 1).fillPoints(shift(outline(border), -t * 0.55, t), true);
  }
  g.fillStyle(COLOUR.ink, 1).fillPoints(outline(border + edge), true);
  g.fillStyle(look.borderColour ?? STICKER_CREAM, 1).fillPoints(outline(border), true);
  g.fillStyle(COLOUR.ink, 1).fillPoints(outline(2.5), true);
  const pts = outline(0);
  const size = radiusOf(pts);
  glossFill(g, outline, look.face, glow, size);
  if (look.rays) sunburst(g, size * 1.1, look.rays, 0xffffff, 0.12);
}

/** The gloss's size for `pts`: most of its smaller half-extent, so a wide slab's bands never invert. */
export function radiusOf(pts: readonly Pt[]): number {
  let x = 1;
  let y = 1;
  for (const p of pts) {
    x = Math.max(x, Math.abs(p.x));
    y = Math.max(y, Math.abs(p.y));
  }
  return Math.min(x, y) * 0.8;
}

/** A plain round die-cut sticker of radius `r` (a convenience for toasts and cards). */
export function roundSticker(g: G, r: number, look: SlabLook): void {
  slabSticker(g, circleOutline(r), look);
}
