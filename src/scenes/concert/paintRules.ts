/** Which water paints are owned and which is in use (pure over the save, unit-tested). */

import { DEFAULT_PAINT, PAINTS } from '../../entities/waterParticle/paints.data';
import type { SaveData } from '../../types/save';

/** The ids of the paints the player owns, the plain one always among them. */
export function ownedPaintIds(save: Pick<SaveData, 'ownedPaints'>): string[] {
  const known = (save.ownedPaints ?? []).filter((id) => PAINTS.some((p) => p.id === id));
  return known.includes(DEFAULT_PAINT) ? known : [DEFAULT_PAINT, ...known];
}

/** True when the paint is owned. */
export function ownsPaint(save: Pick<SaveData, 'ownedPaints'>, id: string): boolean {
  return ownedPaintIds(save).includes(id);
}

/** The paint in use: the saved one when it is owned, else the plain one. */
export function paintInUse(save: Pick<SaveData, 'ownedPaints' | 'paint'>): string {
  return ownsPaint(save, save.paint) ? save.paint : DEFAULT_PAINT;
}

/** The save with `id` chosen; unchanged when it is not owned. */
export function selectPaint<T extends Pick<SaveData, 'ownedPaints' | 'paint'>>(
  save: T,
  id: string,
): T {
  return ownsPaint(save, id) ? { ...save, paint: id } : save;
}

/** The save owning `id` (a known paint), once, and not changing the one in use. */
export function grantPaint<T extends Pick<SaveData, 'ownedPaints'>>(save: T, id: string): T {
  if (!PAINTS.some((p) => p.id === id) || ownsPaint(save, id)) return save;
  return { ...save, ownedPaints: [...ownedPaintIds(save), id] };
}

/** True when the picker should show: a second paint is owned. */
export function pickerVisible(save: Pick<SaveData, 'ownedPaints'>): boolean {
  return ownedPaintIds(save).length >= 2;
}

/** The paint after the one in use among those owned (wrapping round); the one in use when only one is owned. */
export function nextPaintId(save: Pick<SaveData, 'ownedPaints' | 'paint'>): string {
  const owned = ownedPaintIds(save).filter((id) => PAINTS.some((p) => p.id === id));
  const at = owned.indexOf(paintInUse(save));
  return owned[(at + 1) % owned.length] as string;
}

/** True when a hit at `nowMs` may cycle the paint again (a stream landing every frame must not spin through them all). */
export function cycleReady(nowMs: number, lastMs: number, gapMs: number): boolean {
  return nowMs - lastMs >= gapMs;
}
