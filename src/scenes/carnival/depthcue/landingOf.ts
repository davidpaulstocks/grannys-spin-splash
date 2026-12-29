/** What a planned throw tells the cue: its one landing (x, depth, where the bomb ends on the screen, the splash, whether a creature is on it). */

import type { Landing } from '../depthfire/DepthFire';
import type { LaunchPlan } from '../launchers/planLaunch';

export function landingOf(lp: LaunchPlan, u: number): Landing {
  return { x: lp.end.x, y: lp.end.y, u, locked: lp.locks.length > 0, splash: lp.endRadius };
}
