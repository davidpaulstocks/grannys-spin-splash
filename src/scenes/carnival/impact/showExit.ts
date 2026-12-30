/** The show that starts a dramatic exit at the target's spot: pieces, rings, a whoosh or a ping. Pooled effects only; lighter on a slow phone. */

import { waterSound } from '../../../audio/WaterSound';
import { lowFeel } from '../../../systems/feelTier';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import type { CarnivalFx } from '../CarnivalFx';
import type { Reaction } from '../reactions.data';
import { IMPACT_TINT } from './impact.data';

const BURST_DROPS = 16;
const BURST_PIECES = 9;
const PING_SPARKS = 6;
const WHOOSH_STRENGTH = 0.45;
const PING_STRENGTH = 0.8;

const pan = (x: number): number =>
  Math.max(-1, Math.min(1, ((x - view.left) / view.width) * 2 - 1));

/** Starts the look and sound of `exit` at (x, y); (dx, dy) is the way the bomb was going. */
export function showExit(
  fx: CarnivalFx,
  exit: Reaction,
  x: number,
  y: number,
  dx: number,
  dy: number,
): void {
  const half = (n: number): number => (lowFeel() ? Math.ceil(n / 2) : n);
  if (exit === 'burst') {
    fx.splash(x, y, half(BURST_DROPS), 1.5, IMPACT_TINT);
    fx.confetti(x, y, half(BURST_PIECES));
    fx.ring(x, y, 1.6, COLOUR.sunnyGold);
    fx.impact.hit(x, y, dx, dy, 1.8, IMPACT_TINT);
  } else if (exit === 'spinfly' || exit === 'fling') {
    waterSound.blast(pan(x), WHOOSH_STRENGTH);
    fx.ring(x, y, 0.9, COLOUR.cloud);
  } else if (exit === 'popup') {
    waterSound.impact('glass', pan(x), PING_STRENGTH);
    fx.confetti(x, y, half(PING_SPARKS));
    fx.ring(x, y, 1, COLOUR.sunnyGold);
  } else if (exit === 'flop') {
    fx.splash(x, y, half(8), 0.8, IMPACT_TINT);
  }
}
