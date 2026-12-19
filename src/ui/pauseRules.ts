/** When a release on the pause button pauses (pure, unit-tested). */

/** True when the same finger went down and came up on the button and the press lasted `holdMs` or more. */
export function isDeliberatePause(sameFinger: boolean, heldMs: number, holdMs: number): boolean {
  return sameFinger && heldMs >= holdMs;
}
