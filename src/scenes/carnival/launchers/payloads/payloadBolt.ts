/**
 * Sets a bolt's payload traits as it leaves the muzzle, with the `pay` arm on (over the bolt, unit-tested
 * in `tests/unit/payFlight.test.ts` and the phase-2 tests): its speed from its flight time (section
 * 3.4), a cluster's bomblets, a roller's roll, a mega's aftershock and marker; a seeker dart's creature
 * (handed over by the release, `handDart`), a geyser's columns, a sticky blob's catch, phase 3's
 * traits (`payloadBolt3.ts`; a pinball given its whole way again when it leaves a cup) and a
 * boomerang's loop. Every trait is set on every launch, so a pooled bolt never keeps a payload from
 * its last shot.
 */

import { BOLT_OVERSHOOT } from '../../carnival.data';
import type { Bolt } from '../../controls/fire.types';
import { aimedDistance, speedMulFor } from '../flight/flightTimeRules';
import type { LauncherSpec } from '../launcher.types';
import { loopBudget, makeLoop } from './boomerang';
import { MEGA } from './payload.data';
import { BOOMERANG, GEYSER, SEEKER, STICKY } from './payload2.data';
import { MACARON } from './payload3.data';
import { phase3Bolt } from './payloadBolt3';
import { LOB, PINBALL } from './payload4.data';
import { readyRoll, ROLL_PIERCE } from './roller';
import { takeDart } from './seeker';

/** What `applyPayload` reads and writes on a bolt. */
export type PayloadBolt = Pick<
  Bolt,
  | 'x'
  | 'y'
  | 'angle'
  | 'left'
  | 'exact'
  | 'speed'
  | 'pierce'
  | 'ricochets'
  | 'floorBounce'
  | 'splash'
  | 'shake'
  | 'onlyId'
  | 'cluster'
  | 'roll'
  | 'aftershock'
  | 'mega'
  | 'reachMul'
  | 'over'
  | 'landSplash'
  | 'seek'
  | 'path'
  | 'burrow'
  | 'stick'
  | 'size'
  | 'landing'
  | 'bounce'
  | 'bola'
>;

/** Payloads that end where they land, doing their own thing there: no power tier carries them on. */
const LANDS_ONCE: readonly string[] = ['cluster', 'mega', 'geyser', 'sticky', 'macaron'];

/** Gives bolt `b` launcher `l`'s payload: its flight-time speed and what it does where it lands. */
export function applyPayload(b: PayloadBolt, l: LauncherSpec): void {
  const aimed = aimedDistance(b.left, !!b.exact, BOLT_OVERSHOOT);
  b.cluster =
    l.id === 'cluster'
      ? { count: l.count ?? 0, splash: l.bomblet ?? 0 }
      : l.id === 'macaron'
        ? { count: l.bomblets ?? 0, splash: l.bomblet ?? 0, hop: MACARON.hopShare }
        : null;
  b.aftershock = l.id === 'mega' ? (l.aftershock ?? 0) : 0;
  b.mega = l.id === 'mega';
  b.reachMul = 1;
  b.roll = null;
  b.path = null;
  b.landSplash = l.landSplash ?? 0;
  b.burrow =
    l.id === 'geyser'
      ? {
          columns: l.count ?? 1,
          seconds: l.columnS ?? GEYSER.secondsByStage[0],
          foot: l.splash,
          shake: l.shake,
        }
      : null;
  b.stick = l.id === 'sticky' ? { r: l.catchPx ?? STICKY.catchPx, s: STICKY.stickS } : null;
  // A mega hangs over everything and comes down on its marker; a geyser and a sticky blob are lobbed
  // over everything to land on the spot they were aimed at, meeting what is there (`LOB`).
  b.over = l.id === 'mega' ? MEGA.descentPx : b.burrow || b.stick ? LOB.descentPx : null;
  if (b.burrow || b.stick) b.left = aimed;
  if (LANDS_ONCE.includes(l.id)) {
    b.pierce = 0;
    b.ricochets = 0;
    b.floorBounce = false;
  }
  // Phase 3's traits, set (or cleared) on every launch before a roller or boomerang returns early.
  phase3Bolt(b, l, aimed);
  // The geyser's splash and thump come at the foot of its column when it erupts, not where it burrows.
  if (b.burrow) {
    b.splash = 0;
    b.shake = 0;
  }
  const dart = l.id === 'seeker' ? takeDart() : undefined;
  b.seek = l.id === 'seeker' ? { id: dart ?? null } : null;
  if (dart !== undefined && dart !== null) {
    // Locked on its own creature: it meets nothing else on the way, and may chase it a little past.
    b.onlyId = dart;
    b.left = Math.max(b.left, aimed * SEEKER.chaseMul);
  }
  if (l.id === 'roller') {
    readyRoll(b, aimed, l.bowl ?? 0);
    b.speed = speedMulFor('roller', b.left);
    return;
  }
  if (l.id === 'boomerang') return throwLoop(b, aimed);
  b.speed = speedMulFor(l.id, aimed);
}

/** A boomerang's throw: its loop from where it is to the spot `aimed` px along its line, through everything. */
function throwLoop(b: PayloadBolt, aimed: number): void {
  const at = { x: b.x + Math.cos(b.angle) * aimed, y: b.y + Math.sin(b.angle) * aimed };
  b.path = makeLoop({ x: b.x, y: b.y }, at);
  b.left = loopBudget(b.path);
  b.pierce = Math.max(b.pierce, ROLL_PIERCE);
  b.ricochets = 0;
  b.floorBounce = false;
  b.reachMul = BOOMERANG.reachMul;
  // Its loop paces it each frame (`followLoop`); this only starts it at its half loop's pace.
  b.speed = speedMulFor('boomerang', aimed);
}

/**
 * A bolt set off from a two-part rig's cup (its way re-measured from there by the held shot): a
 * boomerang's loop is laid again from where it now leaves, and a dart is given back its chase.
 */
export function leaveCup(b: PayloadBolt): void {
  const aimed = aimedDistance(b.left, !!b.exact, BOLT_OVERSHOOT);
  if (b.path) throwLoop(b, aimed);
  if (b.seek && b.seek.id !== null) b.left = Math.max(b.left, aimed * SEEKER.chaseMul);
  if (b.bounce) b.left = PINBALL.wayPx;
  if (b.landing || b.burrow || b.stick) b.left = aimed;
}
