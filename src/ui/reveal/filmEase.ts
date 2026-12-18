/** The easing curves and interpolation of the gun reveal's film (pure). */

export const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
/** Sine.InOut: slow, smooth, slow. */
export const sineInOut = (t: number): number => 0.5 - Math.cos(Math.PI * clamp01(t)) / 2;
/** Cubic.Out. */
export const cubicOut = (t: number): number => 1 - Math.pow(1 - clamp01(t), 3);
/** Cubic.InOut. */
export const cubicInOut = (t: number): number => {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};
/** Interpolates a zoom so it feels even to the eye (equal ratios in equal times). */
export const lerpZoom = (a: number, b: number, t: number): number =>
  Math.exp(lerp(Math.log(a), Math.log(b), t));
