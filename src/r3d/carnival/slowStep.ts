/** What the launcher's overlay does when its own frame-rate watch says "too slow" (docs/LOOKSWAP_2026-12-31.md). */

import { lookLockOn } from '../../looklock/lookLock';
import { slowMayLeave } from '../../looklock/lookLockRules';
import { dropPaint } from '../paint/paintUniforms';
import type { R3dLayer } from '../R3dLayer';
import type { R3dPerf } from '../r3dPerf';

/**
 * With the look lock on, a slow overlay never takes itself (or its paint) away mid-world: the slow gears lighten the picture
 * and the world keeps its look. Without it: first without the paint, then with fewer pixels, then not at all.
 */
export function slowStep(perf: R3dPerf, layer: R3dLayer): 'leave' | 'watch' {
  if (!slowMayLeave(lookLockOn())) return 'watch';
  if (!perf.watch.crawling && (dropPaint() || layer.soften())) return 'watch';
  return perf.giveUp() ? 'leave' : 'watch';
}
