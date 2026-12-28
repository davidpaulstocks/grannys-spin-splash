/** The money row in the lean HUD: the bag, number and price are not drawn, and coins fly to the bar they fill. */

import { launcherLayout, purseLayout, type HudView } from './hudLayout';
import { hudLean } from './hudLeanState';

/** Where a coin flies to: the money bag, or the start of the gold bar in the lean HUD. */
export function coinHome(v: HudView): { x: number; y: number } {
  if (!hudLean()) {
    const p = purseLayout(v);
    return { x: p.bagX, y: p.y };
  }
  const l = launcherLayout(v);
  return { x: l.barLeft + l.barH / 2, y: l.barY };
}

/** Hides the row's pieces after they have been painted. */
export function hideRow(
  pieces: readonly { setVisible(on: boolean): unknown }[],
  chest: { hide(): void },
): void {
  for (const p of pieces) p.setVisible(false);
  chest.hide();
}
