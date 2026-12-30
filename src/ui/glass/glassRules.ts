/** The glass kit's pure rules (unit-tested): sizes on the 8 px grid, a number and its unit, tabular digits, a digit's roll. */

import { NUMBER, STEP } from './glass.data';

/** `px` rounded up to the 8 px grid, so plates share a few sizes (and so a few pictures). */
export const onGrid = (px: number): number => Math.max(0, Math.ceil(px / STEP - 1e-6)) * STEP;

/** A pill's or plate's corner, never past half its shorter side. */
export const cornerFor = (w: number, h: number, wanted: number): number =>
  Math.max(0, Math.min(wanted, w / 2, h / 2));

/** "125K" is a number and a unit; "3,365" is all number. */
export function splitUnit(text: string): { main: string; unit: string } {
  const m = /^([\d.,]+)(\D+)$/.exec(text.trim());
  return m ? { main: m[1] ?? '', unit: (m[2] ?? '').trim() } : { main: text.trim(), unit: '' };
}

export const isDigit = (ch: string): boolean => ch >= '0' && ch <= '9' && ch.length === 1;

export type BigAlign = 'left' | 'centre' | 'right';

/** One character to lay: its own width, and whether it is part of a unit. */
export interface BigGlyph {
  readonly ch: string;
  readonly w: number;
  readonly small: boolean;
}

export interface BigLayout {
  /** Each character's middle from the row's anchor, px. */
  readonly xs: number[];
  readonly width: number;
}

/**
 * Every big digit takes the same cell (`digitW`), so a number that counts does not shiver; a comma keeps its own
 * width, and a unit stands `gap` off its number whichever side it is on.
 */
export function layBig(
  glyphs: readonly BigGlyph[],
  digitW: number,
  gap: number,
  align: BigAlign,
): BigLayout {
  let run = 0;
  const xs: number[] = [];
  glyphs.forEach((g, i) => {
    const before = glyphs[i - 1];
    if (before && before.small !== g.small) run += gap;
    const cell = (isDigit(g.ch) && !g.small ? digitW : g.w) * NUMBER.tracking;
    xs.push(run + cell / 2);
    run += cell;
  });
  const shift = align === 'left' ? 0 : align === 'right' ? run : run / 2;
  return { xs: xs.map((x) => x - shift), width: run };
}

/** A small character's drop so it stands on the big one's baseline (digits are centred on the row, 0.7 of the size tall). */
export const baselineDrop = (bigPx: number, smallPx: number): number => (bigPx - smallPx) * 0.35;

/** How far a digit still has to roll (1 just changed, 0 at rest) after `dtMs`. */
export const rollStep = (left: number, dtMs: number): number =>
  Math.max(0, left - dtMs / NUMBER.rollMs);

/** The rolling digit's offset (px, from below) and how solid it is, `left` of its way to go. */
export function rollPose(left: number, px: number): { dy: number; alpha: number } {
  const e = left * left;
  return { dy: e * px * NUMBER.rollShare, alpha: 1 - 0.55 * e };
}
