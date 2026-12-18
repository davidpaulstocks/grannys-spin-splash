/** The worlds' own spinner shapes: whisk, citrus, saw blade, candy swirl, daisy, record and the sparkle overlay. */

import Phaser from 'phaser';

import { COLOUR } from '../../utils/colour';
import type { SpinnerDef } from './spinner.types';
import { colourAt, dimColour, fillAndOutline } from './spinnerShapeKit';

/**
 * Kitchen's bespoke `fan` — a balloon whisk seen head-on: looped wires
 * bowing out from a central shaft rather than flat blades (2026-09-12,
 * direct user feedback that spinners should be "entertaining original
 * objects from each world," not one shared shape recoloured).
 */
export function drawWhisk(g: Phaser.GameObjects.Graphics, def: SpinnerDef, dim: number): void {
  const r = def.r;
  const loops = Math.max(4, def.blades);
  for (let i = 0; i < loops; i++) {
    const a = (i / loops) * Math.PI * 2;
    // Each wire is a closed teardrop loop — filled and ink-outlined like
    // every other spinner shape. An earlier stroke-only version collapsed
    // into a dark blob once the wall's fit-scale shrank it.
    g.fillStyle(dimColour(colourAt(def, i), dim), 1);
    g.beginPath();
    for (let t = 0; t <= 1.001; t += 0.08) {
      const bow = Math.sin(t * Math.PI) * r * 0.34;
      const along = r * 0.1 + t * r * 0.9;
      g.lineTo(Math.cos(a) * along - Math.sin(a) * bow, Math.sin(a) * along + Math.cos(a) * bow);
    }
    for (let t = 1; t >= -0.001; t -= 0.08) {
      const bow = Math.sin(t * Math.PI) * r * 0.34 * 0.42;
      const along = r * 0.1 + t * r * 0.9;
      g.lineTo(Math.cos(a) * along + Math.sin(a) * bow, Math.sin(a) * along - Math.cos(a) * bow);
    }
    g.closePath();
    fillAndOutline(g);
  }
  // Chrome collar at the hub where the wires gather.
  g.fillStyle(dimColour(colourAt(def, 3), dim), 1);
  g.beginPath();
  g.arc(0, 0, r * 0.26, 0, Math.PI * 2);
  g.closePath();
  fillAndOutline(g);
}

/**
 * Kitchen's bespoke `whirligig` — a citrus slice: pith-rimmed wedges around
 * a small core. Wedge geometry survives being shrunk far better than wire
 * detail does, so it stays legible at the wall's fit-scaled radius.
 */
export function drawCitrus(g: Phaser.GameObjects.Graphics, def: SpinnerDef, dim: number): void {
  const r = def.r;
  const wedges = Math.max(6, def.blades);
  g.fillStyle(dimColour(colourAt(def, 0), dim), 1);
  g.beginPath();
  g.arc(0, 0, r, 0, Math.PI * 2);
  g.closePath();
  fillAndOutline(g);

  const gap = 0.1;
  for (let i = 0; i < wedges; i++) {
    const from = (i / wedges) * Math.PI * 2 + gap;
    const to = ((i + 1) / wedges) * Math.PI * 2 - gap;
    g.fillStyle(dimColour(colourAt(def, 1 + (i % 2)), dim), 1);
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, r * 0.82, from, to);
    g.closePath();
    g.fillPath();
  }
  g.fillStyle(dimColour(colourAt(def, 0), dim), 1);
  g.fillCircle(0, 0, r * 0.13);
}

/** Workshop's bespoke `whirligig` — a circular saw blade: hard angular teeth and an arbor hole. */
export function drawSawBlade(g: Phaser.GameObjects.Graphics, def: SpinnerDef, dim: number): void {
  const r = def.r;
  const teeth = 12;
  g.fillStyle(dimColour(colourAt(def, 1), dim), 1);
  g.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const next = ((i + 1) / teeth) * Math.PI * 2;
    // Flat leading edge then a raked back edge — reads as a cutting tooth.
    g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    g.lineTo(
      Math.cos(a + (next - a) * 0.42) * r * 0.82,
      Math.sin(a + (next - a) * 0.42) * r * 0.82,
    );
    g.lineTo(Math.cos(next) * r * 0.78, Math.sin(next) * r * 0.78);
  }
  g.closePath();
  fillAndOutline(g);

  g.fillStyle(dimColour(colourAt(def, 2), dim * 0.85), 1);
  g.fillCircle(0, 0, r * 0.42);
  // Arbor hole punched through the middle.
  g.fillStyle(dimColour(colourAt(def, 0), dim * 0.4), 1);
  g.fillCircle(0, 0, r * 0.14);
}

/** Funfair's bespoke `propeller` — a candy-cane spiral: alternating striped arms curling out from the centre. */
export function drawCandySwirl(g: Phaser.GameObjects.Graphics, def: SpinnerDef, dim: number): void {
  const r = def.r;
  const arms = Math.max(3, def.blades);
  for (let i = 0; i < arms; i++) {
    const base = (i / arms) * Math.PI * 2;
    // Stripe pairs: each arm is drawn twice, offset, in two palette colours.
    for (const [offset, colourIndex, width, ink] of [
      [0, i, 11, true],
      [0, i, 7, false],
      [0.16, i + 1, 4, false],
    ] as const) {
      g.lineStyle(width, ink ? COLOUR.ink : dimColour(colourAt(def, colourIndex), dim), 1);
      g.beginPath();
      for (let t = 0; t <= 1.001; t += 0.08) {
        const a = base + offset + t * 1.5; // curl as it goes out
        const d = t * r;
        if (t === 0) g.moveTo(Math.cos(a) * d, Math.sin(a) * d);
        else g.lineTo(Math.cos(a) * d, Math.sin(a) * d);
      }
      g.strokePath();
    }
  }
  g.fillStyle(dimColour(colourAt(def, 2), dim), 1);
  g.fillCircle(0, 0, r * 0.16);
}

/**
 * Garden's bespoke `fan` — a daisy: fat rounded petals around a seeded
 * centre. The shared `fan` shape is a grey-blue extractor blade, which read
 * as workshop hardware bolted onto a flower bed; a garden's spinning thing
 * is a flower head.
 */
export function drawDaisy(g: Phaser.GameObjects.Graphics, def: SpinnerDef, dim: number): void {
  const r = def.r;
  const petals = Math.max(5, def.blades);
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    g.fillStyle(dimColour(colourAt(def, i), dim), 1);
    g.beginPath();
    // A rounded lobe: out along the petal axis, bulging either side.
    for (let t = 0; t <= 1.001; t += 0.08) {
      const along = r * 0.18 + t * r * 0.94;
      const bulge = Math.sin(t * Math.PI) * r * 0.38;
      g.lineTo(
        Math.cos(a) * along - Math.sin(a) * bulge,
        Math.sin(a) * along + Math.cos(a) * bulge,
      );
    }
    for (let t = 1; t >= -0.001; t -= 0.08) {
      const along = r * 0.18 + t * r * 0.94;
      const bulge = Math.sin(t * Math.PI) * r * 0.38;
      g.lineTo(
        Math.cos(a) * along + Math.sin(a) * bulge,
        Math.sin(a) * along - Math.cos(a) * bulge,
      );
    }
    g.closePath();
    fillAndOutline(g);
  }
  g.fillStyle(dimColour(0xffc93c, dim), 1);
  g.beginPath();
  g.arc(0, 0, r * 0.34, 0, Math.PI * 2);
  g.closePath();
  fillAndOutline(g);
  // Seed stipple in the centre.
  g.fillStyle(COLOUR.ink, dim * 0.35);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    g.fillCircle(Math.cos(a) * r * 0.17, Math.sin(a) * r * 0.17, 1.8);
  }
}

/**
 * Disco's bespoke `pinwheel` — a vinyl record: black disc, concentric
 * grooves, coloured centre label and a spindle hole. Reads unmistakably as
 * the dancefloor's own object where a child's pinwheel did not.
 */
export function drawRecord(g: Phaser.GameObjects.Graphics, def: SpinnerDef, dim: number): void {
  const r = def.r;
  g.fillStyle(dimColour(0x1f2138, Math.max(dim, 0.75)), 1);
  g.beginPath();
  g.arc(0, 0, r, 0, Math.PI * 2);
  g.closePath();
  fillAndOutline(g);

  g.lineStyle(1, COLOUR.cloud, dim * 0.22);
  for (let i = 1; i <= 4; i++) {
    g.strokeCircle(0, 0, r * (0.5 + i * 0.11));
  }
  // A single bright sheen arc — the light catching the vinyl as it turns.
  g.lineStyle(3, COLOUR.cloud, dim * 0.3);
  g.beginPath();
  g.arc(0, 0, r * 0.82, -Math.PI * 0.85, -Math.PI * 0.45);
  g.strokePath();

  g.fillStyle(dimColour(colourAt(def, 0), dim), 1);
  g.beginPath();
  g.arc(0, 0, r * 0.38, 0, Math.PI * 2);
  g.closePath();
  fillAndOutline(g);
  g.fillStyle(COLOUR.ink, 1);
  g.fillCircle(0, 0, r * 0.08);
}

/** Disco-world extra: a scatter of glitter specks over whatever shape already drew (SpinnerDef.sparkle). */
export function drawSparkleOverlay(
  g: Phaser.GameObjects.Graphics,
  def: SpinnerDef,
  dim: number,
): void {
  const r = def.r;
  // Fixed offsets, not random — a spinner redraws on every state change and
  // twinkling positions jumping around on each redraw would read as noise.
  const specks: readonly (readonly [number, number, number])[] = [
    [0.55, 0.3, 2.4],
    [-0.4, 0.62, 1.8],
    [0.12, -0.7, 2.1],
    [-0.68, -0.22, 1.6],
    [0.74, -0.34, 1.5],
  ];
  for (const [fx, fy, size] of specks) {
    g.fillStyle(COLOUR.cloud, Math.min(1, dim + 0.25));
    g.fillCircle(fx * r, fy * r, size);
  }
}
