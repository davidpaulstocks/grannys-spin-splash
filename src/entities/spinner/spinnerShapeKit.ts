/** The helpers every spinner shape draws with: the Ink outline, brightness by state and the style's colours. */

import Phaser from 'phaser';

import { COLOUR } from '../../utils/colour';
import type { SpinnerDef } from './spinner.types';

/**
 * Ink outline weight (2026-09-12, direct user feedback: spinners had to
 * "match scene style carefully so they feel native not add on"). Every
 * delivered world background is hand-illustrated with thick dark
 * outlines (CLAUDE.md §8.3: "hand-painted watercolour with thick black
 * outlines"), while these procedural shapes were flat untouched fills —
 * which is exactly what made them read as pasted-on vector art. Outlining
 * every shape in Ink at the §5.4 "4px emphasis" weight is the single
 * biggest thing that puts them *in* the scene.
 */
export const OUTLINE_WIDTH = 3.5;

/** Fills the current path, then strokes it in Ink — the house style for every spinner shape. */
export function fillAndOutline(g: Phaser.GameObjects.Graphics): void {
  g.fillPath();
  g.lineStyle(OUTLINE_WIDTH, COLOUR.ink, 0.9);
  g.strokePath();
}

export function dimColour(hex: number, dim: number): number {
  const r = Math.floor(((hex >> 16) & 0xff) * dim);
  const g = Math.floor(((hex >> 8) & 0xff) * dim);
  const b = Math.floor((hex & 0xff) * dim);
  return (r << 16) | (g << 8) | b;
}

export function colourAt(def: SpinnerDef, index: number): number {
  return Phaser.Display.Color.HexStringToColor(def.colors[index % def.colors.length]).color;
}
