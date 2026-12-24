/**
 * Sets a bolt's payload traits as it leaves the muzzle, with the `pay` arm on (pure over the bolt,
 * unit-tested in `tests/unit/payFlight.test.ts`): its speed from its flight time (section 3.4), a
 * cluster's bomblets, a roller's roll, a mega's aftershock and marker. Every trait is set on every
 * launch, so a pooled bolt never keeps a payload from its last shot.
 */

import { BOLT_OVERSHOOT } from '../../carnival.data';
import type { Bolt } from '../../controls/fire.types';
import { aimedDistance, speedMulFor } from '../flight/flightTimeRules';
import type { LauncherSpec } from '../launcher.types';
import { MEGA } from './payload.data';
import { readyRoll } from './roller';

/** What `applyPayload` reads and writes on a bolt. */
export type PayloadBolt = Pick<
  Bolt,
  | 'left'
  | 'exact'
  | 'speed'
  | 'pierce'
  | 'ricochets'
  | 'floorBounce'
  | 'splash'
  | 'shake'
  | 'cluster'
  | 'roll'
  | 'aftershock'
  | 'mega'
  | 'reachMul'
  | 'over'
  | 'landSplash'
>;

/** Gives bolt `b` launcher `l`'s payload: its flight-time speed and what it does where it lands. */
export function applyPayload(b: PayloadBolt, l: LauncherSpec): void {
  const aimed = aimedDistance(b.left, !!b.exact, BOLT_OVERSHOOT);
  b.cluster = l.id === 'cluster' ? { count: l.count ?? 0, splash: l.bomblet ?? 0 } : null;
  b.aftershock = l.id === 'mega' ? (l.aftershock ?? 0) : 0;
  b.mega = l.id === 'mega';
  b.reachMul = 1;
  b.roll = null;
  b.landSplash = l.landSplash ?? 0;
  // A mega hangs over everything and comes down on its marker.
  b.over = l.id === 'mega' ? MEGA.descentPx : null;
  // A cluster and a mega burst where they land: no power tier carries them on through things.
  if (l.id === 'cluster' || l.id === 'mega') {
    b.pierce = 0;
    b.ricochets = 0;
    b.floorBounce = false;
  }
  if (l.id === 'roller') {
    readyRoll(b, aimed, l.bowl ?? 0);
    b.speed = speedMulFor('roller', b.left);
    return;
  }
  b.speed = speedMulFor(l.id, aimed);
}
