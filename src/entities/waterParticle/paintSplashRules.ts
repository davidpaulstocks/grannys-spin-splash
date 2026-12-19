/** When a painted splash sticker may be drawn (pure, unit-tested). */

/** True when at least `minGapMs` has passed since the last sticker and fewer than `maxAlive` are showing. */
export function splashAllowed(
  nowMs: number,
  lastMs: number,
  liveCount: number,
  minGapMs: number,
  maxAlive: number,
): boolean {
  return nowMs - lastMs >= minGapMs && liveCount < maxAlive;
}
