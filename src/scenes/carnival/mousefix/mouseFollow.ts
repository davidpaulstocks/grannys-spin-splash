/**
 * A mouse's bombs, as the touch fix's: one aimed within a little of a creature follows it (gently: half a finger's turn), and one that
 * comes down at a creature's edge counts. Wraps `live.launch` and `live.onLand`; every wrap answers "as before" for a finger.
 */

import type { CarnivalFire } from '../CarnivalFire';
import { BOLT_SPEED } from '../carnival.data';
import type { Bolt } from '../controls/fire.types';
import { depthFire, type DepthFire } from '../depthfire/DepthFire';
import { rigFrame } from './rigFrame';
import { MOUSEFIX } from './mousefix.data';
import { mouseHomeNow } from './homeNow';
import { aimedFollow, edgeCatch, mouseFixing } from './mousefixRules';

/** Wires the mouse's follow and edge catch onto `live` (call after `attachChaseLand`). */
export function attachMouseFix(live: DepthFire, fire: CarnivalFire): void {
  rigFrame.armed = true;
  const launch = live.launch.bind(live);
  live.launch = (b, l, shots, things) => {
    launch(b, l, shots, things);
    const f = live.flights.get(b);
    if (!mouseFixing() || !f?.chase || f.chase.id !== null || b.cageOnly) return;
    const spot = {
      x: f.from.x + Math.cos(b.angle) * f.way,
      y: f.from.y + Math.sin(b.angle) * f.way,
    };
    const secs = f.way / (BOLT_SPEED * (b.speed ?? 1));
    const targets = things.filter((h) => h.kind === 'target' && h.ref);
    f.chase.id = aimedFollow(spot, secs, targets, depthFire.live?.place.foresee ?? ((h) => h));
  };
  const steer = live.steer.bind(live);
  live.steer = (b, things, dt) => {
    // The chase turns by half a finger's rate while a mouse plays (`homing()` reads this only during the call).
    mouseHomeNow.value = mouseFixing()
      ? { turn: MOUSEFIX.homingTurnMul, stretch: MOUSEFIX.homingStretchMul }
      : null;
    try {
      return steer(b, things, dt);
    } finally {
      mouseHomeNow.value = null;
    }
  };
  const prev = live.onLand;
  live.onLand = (b: Bolt, f, u) => {
    prev?.(b, f, u);
    if (!mouseFixing() || b.hits.size > 0 || b.cageOnly || b.onlyId !== undefined) return;
    const things = fire.host.hittables().filter((h) => h.kind === 'target' && h.ref);
    const id = edgeCatch(b, things, f.chase?.id ?? null);
    const h = id === null ? undefined : things.find((t) => t.id === id);
    if (!h) return;
    b.hits.add(h.id);
    fire.host.onHit(h, b, 0, b.x, b.y);
  };
}
