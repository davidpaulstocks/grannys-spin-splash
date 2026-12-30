/** A miss in the Garden: air goes by, softer than any hit; a creature the bomb came down beside ducks, gets a few drops on it and pays a single coin. */

import { lowFeel } from '../../../../systems/feelTier';
import type { JuiceHost } from '../../juice/Juice';
import { NEAR_MISS } from '../../juice/juice.data';
import { playJuice } from '../../juice/juiceAudio';
import { whiffLayers } from '../../juice/juiceSoundPlan';
import { NEAR } from './miss.data';
import { missFeelOn, nearlyHit } from './missRules';

export function softMiss(h: JuiceHost, x: number, y: number, pan: number): void {
  if (!missFeelOn()) return;
  const near = nearlyHit(x, y, h.fire.host.hittables());
  const gain = near ? NEAR.whiff : NEAR.clearWhiff;
  playJuice(
    whiffLayers().map((l) => ({ ...l, gain: l.gain * gain })),
    pan,
  );
  if (!near) return;
  const t = near.ref as { squash?: number } | null;
  if (t && typeof t.squash === 'number') t.squash = Math.max(t.squash, NEAR_MISS.flinch);
  const d = Math.max(1, Math.hypot(x - near.x, y - near.y));
  const ex = near.x + ((x - near.x) / d) * near.r;
  const ey = near.y + ((y - near.y) / d) * near.r;
  h.fx.splash(ex, ey, lowFeel() ? NEAR.dropsLow : NEAR.drops, NEAR.dropScale, h.fire.bombTint);
  h.pay?.(NEAR.coins, near.x, near.y);
}
