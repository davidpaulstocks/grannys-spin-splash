/** Where a gang member's marks go and how big they are (pure, unit-tested). */

import { BROW_R, GANG_SETS, MARK_AT, MARK_SIZE, SCARF_R } from './gang.data';

export interface MarkPlace {
  readonly x: number;
  readonly y: number;
  readonly scale: number;
}

/** The brow and the neckerchief of member `id` standing at (x, y) with body `size` px (before the baked-texture scale). */
export function marksFor(
  id: string,
  x: number,
  y: number,
  size: number,
): { brow: MarkPlace; scarf: MarkPlace } {
  const m = Object.values(GANG_SETS)
    .flatMap((g) => g.members)
    .find((g) => g.id === id);
  const b = m?.brow ?? MARK_AT.brow;
  const s = m?.scarf ?? MARK_AT.scarf;
  const k = m?.markScale ?? 1;
  const browPx = Math.max(MARK_SIZE.browMinPx, size * MARK_SIZE.brow * k);
  const scarfPx = Math.max(MARK_SIZE.scarfMinPx, size * MARK_SIZE.scarf * k);
  return {
    brow: { x: x + b.x * size, y: y + b.y * size, scale: browPx / (BROW_R * 2) },
    scarf: { x: x + s.x * size, y: y + s.y * size, scale: scarfPx / (SCARF_R * 2) },
  };
}
