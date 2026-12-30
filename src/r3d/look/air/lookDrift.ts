/** The wave progress the grade drifts with, kept apart so the stage, its air and the painted-backdrop layer all read one number. */


let progress = 0;
let live: { arr: number[]; base: number[] } | null = null;

export const lookProgress = (): number => progress;
export const setLookProgress = (p: number): void => {
  progress = p;
};

/** A stage's lights are registered here so they can be warmed in place as the progress climbs. */
export function trackLights(arr: number[]): void {
  live = { arr, base: [...arr] };
}

/** Warms the registered lights by `tint` (a multiplier from untouched to the place's drift). */
export function driftLights(tint: readonly number[]): void {
  if (!live) return;
  for (let i = 0; i < live.arr.length; i++) live.arr[i] = (live.base[i] ?? 1) * (tint[i] ?? 1);
}

