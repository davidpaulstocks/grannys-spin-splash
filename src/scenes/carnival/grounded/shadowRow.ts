/** Where a grounded creature's shadow lies (the one call `RowShadows` makes before its old way): at its feet, or on the lawn far below a wing. */

import type { CarnivalTarget } from '../CarnivalTarget';
import { lawnY, scaleAt } from '../depthfire/depthFireRules';
import { halfFeet, shadowOf } from './groundedRules';
import { seam, stateOf, tallOf } from './groundedState';

export interface GroundShadow {
  readonly y: number;
  readonly u: number;
  readonly scale: number;
  readonly fence: boolean;
  /** Times the shadow's usual width, and its darkness. */
  readonly wide: number;
  readonly alpha: number;
}

/** The shadow of `t`, or null where the old row shadow stays (a villain, a sitter, a creature the module leaves be). */
export function shadowFor(t: CarnivalTarget): GroundShadow | null {
  const s = stateOf(t);
  const lawn = seam.lawn?.();
  if (!s || !lawn || s.cls === 'still') return null;
  const onLawn = s.lawns;
  const feetY = onLawn ? s.feet : t.y + halfFeet(t.size, 0, tallOf(t));
  const o = shadowOf({
    cls: onLawn ? 'ground' : s.cls === 'ground' ? 'mixed' : s.cls,
    x: t.x,
    feetY,
    size: t.size,
    rowY: onLawn ? lawnY(s.row, lawn) : feetY,
    hop: s.hop,
    lawn,
  });
  return {
    y: o.y,
    u: s.row,
    scale: onLawn ? scaleAt(s.row) : 1,
    fence: false,
    wide: o.wide,
    alpha: o.alpha,
  };
}
