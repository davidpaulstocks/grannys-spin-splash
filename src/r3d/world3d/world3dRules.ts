/** The pure rules of the dealt 3D arm (unit-tested): who is capable, which arm a player plays, which frame-rate bucket. */

import { CAPABLE, FPS_BUCKETS } from './world3d.data';

/** What a device says about itself (0 where the browser does not say). */
export interface CapabilityFacts {
  readonly webgl2: boolean;
  readonly memoryGb: number;
  readonly cores: number;
}

/** Whether this device may be dealt the arm: WebGL 2, and enough memory and cores where it says. */
export function capable(f: CapabilityFacts): boolean {
  if (!f.webgl2) return false;
  if (f.memoryGb > 0 && f.memoryGb < CAPABLE.minMemoryGb) return false;
  if (f.cores > 0 && f.cores < CAPABLE.minCores) return false;
  return true;
}

/** `auto` is a device that cannot run it: plays 2D, counted in neither arm. */
export type World3dArm = 'off' | 'on' | 'auto';

/** The session's arm: the kill switch, then a forced link (test builds), then capability, then the dealt arm. */
export function resolveWorld3d(
  kill: boolean,
  forced: string | undefined,
  isCapable: () => boolean,
  deal: () => string,
): World3dArm {
  if (!kill) return 'off';
  if (forced === 'on' || forced === 'off') return forced;
  if (!isCapable()) return 'auto';
  return deal() === 'on' ? 'on' : 'off';
}

/** The bucket a frame rate falls in. */
export function fpsBucket(fps: number): string {
  let name: string = FPS_BUCKETS[0].name;
  for (const b of FPS_BUCKETS) if (fps >= b.from) name = b.name;
  return name;
}
