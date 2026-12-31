/** How the Jungle's small friends move: pure, unit-tested. Places are seen ones: `nx` a share of the view's half width, `up` a share of its height over the floor. */

import { LIFE } from './jungle.data';

const TAU = Math.PI * 2;

export interface Wander {
  readonly nx: number;
  readonly up: number;
  readonly z: number;
}

/** Firefly `i` at `t` seconds: it hangs over the edges of the clearing, never in the middle where the gang plays. */
export function fireflyAt(i: number, t: number): Wander {
  const a = i * 2.399;
  const side = i % 2 ? 1 : -1;
  return {
    nx: side * (0.72 + 0.2 * Math.sin(t * 0.31 + a)),
    up: 0.045 + 0.035 * Math.sin(t * 0.43 + a * 1.7) + 0.012 * Math.sin(t * 1.3 + a),
    z: -0.75 + 0.45 * Math.sin(a * 3.1),
  };
}

/** How bright it glows, 0.08 (all but out) to 1. */
export function fireflyGlow(i: number, t: number): number {
  const s = 0.5 + 0.5 * Math.sin((t * LIFE.flies.pulseHz + i * 0.37) * TAU);
  return 0.08 + 0.92 * s * s;
}

/** Butterfly `i` at `t` seconds, `flee` 1 (just splashed) falling to 0: it flutters across the far clearing, and up out of the way when wet. */
export function butterflyAt(i: number, t: number, flee: number): Wander & { readonly tilt: number } {
  const a = t * 0.2 + i * 2.1;
  return {
    nx: Math.sin(a * 1.3 + i) * 0.86,
    up: 0.06 + 0.03 * Math.sin(a * 5) + 0.02 * Math.sin(a * 11) + flee * 0.1,
    z: -1.02 + 0.22 * Math.sin(a * 1.7),
    tilt: Math.sin(a * 6) * 0.35,
  };
}

/** How far open the eyes in the leaves are at `t` seconds since they opened, with `forS` to go until they shut: a blink every so often. */
export function eyesOpen(t: number, forS: number): number {
  if (t < 0 || t > forS) return 0;
  const edge = Math.min(1, t / 0.12, (forS - t) / 0.12);
  const blink = (t % 1.1) / 1.1;
  return Math.max(0.06, Math.min(edge, blink > 0.88 ? Math.abs(blink - 0.94) / 0.06 : 1));
}
