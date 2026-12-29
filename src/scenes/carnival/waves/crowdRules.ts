/**
 * Room on the stage (pure but for the last count, unit-tested): how many more creatures fit before they
 * cover too much of it, the lanes they keep to under the HUD, and how one leaving past the top fades.
 */

import { view } from '../../../utils/view';
import type { Bounds } from '../behaviours';
import { INSTRUMENT_SLOTS, PORTRAIT_SIZE_SCALE } from '../carnival.data';
import { PIPS } from '../impact/soak.data';
import { CROWD_ON, HUD_CLEAR_PX, STAGE_ROOM } from './crowd.data';

const side = (portrait: boolean): 'portrait' | 'landscape' => (portrait ? 'portrait' : 'landscape');

/** How many more creatures fit on stage `b` with creatures of `sizes` px on it. */
export function roomFor(sizes: readonly number[], b: Bounds, portrait: boolean): number {
  const stage = (b.right - b.left) * (b.bottom - b.top) * STAGE_ROOM.share[side(portrait)];
  const next = STAGE_ROOM.nextPx * (portrait ? PORTRAIT_SIZE_SCALE : 1);
  const used = sizes.reduce((sum, s) => sum + s * s, 0);
  return Math.max(0, Math.floor((stage - used) / (next * next)));
}

/** The part of stage `b` creatures move in: its top kept clear of the HUD. */
export function lanesOf(b: Bounds, portrait: boolean): Bounds {
  return CROWD_ON ? { ...b, top: b.top + HUD_CLEAR_PX[side(portrait)] } : b;
}

/** How solid a creature `size` px tall at `y` is as it crosses the lanes' top: 1 on the stage, 0 once wholly past it. */
export function topFade(y: number, size: number, laneTop: number): number {
  return CROWD_ON ? Math.max(0, Math.min(1, 1 - (laneTop - y) / (size * 0.75))) : 1;
}

/** Friendly singers that may be out at once. */
export function singerSlots(): number {
  return CROWD_ON ? STAGE_ROOM.singers[side(view.portrait)] : INSTRUMENT_SLOTS;
}

/** Rows of drops shown at once. */
export function rowsAtOnce(portrait: boolean): number {
  return CROWD_ON ? STAGE_ROOM.dropRows[side(portrait)] : PIPS.rowsMax;
}

let room = Infinity;

/** The field's count this frame. */
export function noteRoom(sizes: readonly number[], b: Bounds): void {
  room = CROWD_ON ? roomFor(sizes, b, view.portrait) : Infinity;
}

/** How many more creatures fit now (Infinity before a field has counted). */
export const roomNow = (): number => room;
