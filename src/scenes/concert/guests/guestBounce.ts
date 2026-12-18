/** How a guest bounces on the beat (pure): a lift in px, 0 at the beat's start, highest halfway to the next. */

/** Lift for beat phase 0..1: a half sine, so the guest lands on each beat. */
export function bounceLift(phase: number, amplitudePx: number): number {
  const p = phase - Math.floor(phase);
  return -Math.sin(p * Math.PI) * amplitudePx;
}
