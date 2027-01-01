/** Sets a bolt's launcher traits when it leaves the muzzle: size, speed, pierce, bounces, splash and puddle. */

import type { Bolt } from '../controls/fire.types';
import type { LauncherSpec } from './launcher.types';
import { applyPayload } from './payloads/payloadBolt';
import { takeLock } from '../deskclick/clickLock';
import { oneBolt } from '../onebomb/onebombRules';
import { superBolt } from '../superbomb/superState';
import { view } from '../../../utils/view';
import { wallMaxFor } from '../wallbounce/wallRules';

/** Hops a power-tier ricochet gives (the tier's own rule, before a launcher's bounces). */
const TIER_RICOCHETS = 2;

export function applyLauncher(
  b: Bolt,
  l: LauncherSpec,
  tier: { size: number; pierce: number; ricochet: boolean },
  sizeMul: number,
): void {
  b.size = tier.size * l.size * sizeMul;
  b.pierce = Math.max(tier.pierce, l.pierce);
  const hops = Math.max(tier.ricochet ? TIER_RICOCHETS : 0, l.bounces);
  b.ricochets = b.fixed ? 0 : hops;
  b.floorBounce = l.bounces > 0 && !b.fixed;
  b.speed = l.speed;
  b.splash = l.splash;
  b.puddle = l.puddleS > 0 ? { s: l.puddleS, r: l.puddleR } : null;
  b.shake = l.shake;
  // Side walls (`wallbounce/`): a fresh count every launch, so a pooled bolt never keeps its last flight's.
  b.walls = 0;
  b.wallMax = wallMaxFor(l.id, tier.ricochet, b.fixed);
  // With the `pay` arm on: flight by time, and the four new payloads' traits.
  if (l.pay) applyPayload(b, l);
  oneBolt(b);
  superBolt(b, view.portrait);
  takeLock(b);
}
