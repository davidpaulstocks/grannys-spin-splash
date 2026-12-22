/** The flood's water level over time (pure). */

import { FLOOD } from '../fuses.data';

/** 0 to 1 water level (of the final height) at `ms` into the flood. */
export function floodLevel(ms: number): number {
  if (ms < 0 || ms >= FLOOD.totalMs) return 0;
  if (ms < FLOOD.riseMs) return ms / FLOOD.riseMs;
  const left = FLOOD.totalMs - ms;
  return left < FLOOD.drainMs ? left / FLOOD.drainMs : 1;
}
