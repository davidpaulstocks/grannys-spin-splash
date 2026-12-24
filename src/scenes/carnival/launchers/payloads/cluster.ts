/**
 * The cluster (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 3.5) as pure rules: where its
 * balloon lands it bursts once into bomblets that hop outward, each to its own spot, never bursting
 * again; all of one burst share what the balloon has already hit, so nothing is paid twice for one
 * creature in one shot. Unit-tested in `tests/unit/payCluster.test.ts`.
 */

import type { Pt } from '../launcherRules';
import { CLUSTER } from './payload.data';

/** The box a bomblet must land in (the view, above the play line). */
export interface Box {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

/** The golden share: hop lengths spread evenly over their range without a pattern the eye picks out. */
const GOLDEN = 0.618034;

/**
 * Where each of `n` bomblets from a burst at (x, y) lands: evenly round the circle (turned by `angle0`,
 * the way the balloon was flying), `CLUSTER.hopMinPx` to `hopMaxPx` out (times `hop`: a Macaron's
 * small ones hop a shorter way), held inside `box` less its pad.
 */
export function clusterHops(
  x: number,
  y: number,
  n: number,
  angle0: number,
  box: Box,
  hop = 1,
): Pt[] {
  const count = Math.max(1, Math.round(n));
  const pad = CLUSTER.edgePadPx;
  const step = (Math.PI * 2) / count;
  return Array.from({ length: count }, (_, i) => {
    const a = angle0 + (i + 0.5) * step;
    const len =
      hop * (CLUSTER.hopMinPx + (CLUSTER.hopMaxPx - CLUSTER.hopMinPx) * ((i * GOLDEN) % 1));
    return {
      x: Math.min(box.right - pad, Math.max(box.left + pad, x + Math.cos(a) * len)),
      y: Math.min(box.bottom - pad, Math.max(box.top + pad, y + Math.sin(a) * len)),
    };
  });
}

/** How high a bomblet is drawn at `progress` (0 to 1) of a hop `len` px long. */
export function bombletLift(progress: number, len: number): number {
  const p = Math.max(0, Math.min(1, progress));
  return CLUSTER.hopArc * len * 4 * p * (1 - p);
}

/** What the burst takes from a bolt: its bomblets and their splash, once (a second landing bursts nothing). */
export interface ClusterLoad {
  count: number;
  splash: number;
  /** How far its bomblets hop against a cluster's (absent: 1). */
  hop?: number;
}

/** Takes the cluster off bolt `b` and returns it (null if it has none left): a bolt bursts once. */
export function takeCluster(b: { cluster?: ClusterLoad | null }): ClusterLoad | null {
  const load = b.cluster ?? null;
  b.cluster = null;
  return load && load.count > 0 ? load : null;
}

/** How far the bomblets reach from the burst, for the preview's faint outer ring, px. */
export function clusterReach(bombletSplash: number, hop = 1): number {
  return CLUSTER.hopMaxPx * hop + bombletSplash;
}
