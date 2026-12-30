/** Which print a prop wears, and which prints are made (pure, unit-tested). */

import { LID, SHEETS, SWAY, TURNS, type Cell, type Sheet, type SheetId } from './props.data';

/** The game's texture key of a printed sheet. */
export const sheetKey = (id: SheetId): string => `u3d_${id}`;

/** The print nearest to `turn` (-1 to 1). */
export function turnName(turn: number): string {
  const k = (Math.min(1, Math.max(-1, turn)) + 1) / 2;
  return `t${Math.round(k * (TURNS.count - 1))}`;
}

/** The print of a lid `k` of the way from ajar to open. */
export function lidName(k: number): string {
  const i = Math.round(Math.min(1, Math.max(0, k)) * (LID.steps + 1));
  return i === 0 ? 'ajar' : i > LID.steps ? 'open' : `lid${i - 1}`;
}

/** Where the cage is in its swing, -1 to 1: slow and small at rest, wider as it steps forward, quick while it is shaken. */
export function swayOf(ageS: number, shakePx: number, forward: number): number {
  const w = 2 * Math.PI * ageS;
  const rest = Math.sin(w * SWAY.hz) * (SWAY.rest + (1 - SWAY.rest) * Math.min(1, forward));
  const hard = Math.min(1, Math.abs(shakePx) / SWAY.shakePx);
  return rest * (1 - hard) + Math.sin(w * SWAY.shakeHz) * hard;
}

/** What is printed: everything, or on a light machine only what a painting is replaced with. */
export function sheetsFor(full: boolean): readonly Sheet[] {
  if (full) return SHEETS;
  return SHEETS.map((s) => ({ ...s, cells: s.cells.filter((c) => c.paints !== undefined) }));
}

/** Every painting a sheet replaces, and which of its pictures does. */
export function swapsOf(sheet: Sheet): readonly { readonly key: string; readonly cell: number }[] {
  return sheet.cells.flatMap((c: Cell, cell) => (c.paints ? [{ key: c.paints, cell }] : []));
}
