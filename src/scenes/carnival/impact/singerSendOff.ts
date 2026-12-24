/**
 * A drenched singer's send-off: the moment its last drop empties it whirls, corks or cartwheels off the
 * stage with a whoosh or a ping, a streak of stars and water behind it and the top note (`emptyExit.ts`
 * picks the exit). It used to stand posing under four emptied drops for 6.5 s.
 */

import { view } from '../../../utils/view';
import type { HitCtx } from '../CarnivalHits';
import type { CarnivalTarget } from '../CarnivalTarget';
import type { Reaction } from '../reactions.data';
import type { FlightState } from '../targetFlight';
import { bonk } from './bonk';
import { singerExit } from './emptyExit';
import { showExit } from './showExit';
import { SENDOFF } from './soak.data';
import { bonkStep } from './soakRules';

let last: Reaction | null = null;

const pan = (x: number): number =>
  Math.max(-1, Math.min(1, ((x - view.left) / view.width) * 2 - 1));

/** Sends the drenched singer `t` off the stage now; returns the exit it took. */
export function sendSingerOff(c: HitCtx, t: CarnivalTarget, r = Math.random()): Reaction {
  const exit = singerExit(last, r);
  last = exit;
  // Off toward the wider side of the stage (a cork goes straight up).
  const side = exit === 'popup' ? 0 : t.x < view.centreX ? 1 : -1;
  showExit(c.fx, exit, t.x, t.y, side, -1);
  c.fx.impact.soak.stars(t.x, t.y, 6, 1.2);
  t.pop(exit, side || 0.0001, -1);
  const f = t.flightVelocity as FlightState | null;
  if (f) {
    f.vx = side * SENDOFF.speed * SENDOFF.across;
    f.vy = -SENDOFF.speed * (side === 0 ? SENDOFF.corkSpeed : SENDOFF.up);
    f.spin = Math.abs(f.spin) * SENDOFF.spinLight * (side || 1);
    f.offstage = true;
    f.max = SENDOFF.flightS;
  }
  t.onTrail = (x, y) => {
    c.fx.trail(x, y);
    c.fx.impact.soak.streak(x, y);
  };
  bonk(bonkStep(t.maxHp, t.maxHp), pan(t.x), true);
  return exit;
}
