/** Pure sums of what moves in Antarctica (unit-tested): the aurora's folds, the glitter, the penguins at the edge, the swell. */

/** How far a curtain of the aurora is pushed up or down at `u` (0 to 1 across) at time `t`, a share of its height. */
export function fold(u: number, t: number, pace: number, at: number): number {
  return (
    0.16 * Math.sin(u * 7 + t * pace * 2.2 + at) +
    0.08 * Math.sin(u * 17 - t * pace * 3.1 + at * 2) +
    0.05 * Math.sin(u * 31 + t * pace * 5)
  );
}

/** How bright the curtain is there, 0 to 1: rays wander along it. */
export function rayAt(u: number, t: number, pace: number, at: number): number {
  const v =
    0.55 +
    0.3 * Math.sin(u * 11 - t * pace * 4 + at) +
    0.2 * Math.sin(u * 23 + t * pace * 6.5 + at * 3);
  return Math.max(0.08, Math.min(1, v));
}

/** Glint `i`: where it lies (0 to 1 across and deep) and how bright it is now. Each lives a moment, then is somewhere else. */
export function glintAt(
  i: number,
  t: number,
): { readonly u: number; readonly v: number; readonly a: number } {
  const life = 1.1 + ((i * 7) % 5) * 0.32;
  const p = t / life + i * 0.37;
  const n = Math.floor(p);
  const h = (k: number): number => {
    const q = Math.sin((i + 1) * 12.9898 + n * 78.233 + k * 37.719) * 43758.5453;
    return q - Math.floor(q);
  };
  return { u: h(1), v: h(2), a: Math.sin((p - n) * Math.PI) ** 2 };
}

export interface SliderAt {
  /** 0 where its run begins, 1 at the shelf's edge; past it, it is in the air. */
  readonly along: number;
  /** Up on its feet still, or on its belly. */
  readonly belly: boolean;
  /** How high it is off the ice, a share of its own height; below 0 it is going under. */
  readonly up: number;
  /** Share of the splash it has left, 0 none, 1 just gone in. */
  readonly splash: number;
  readonly a: number;
}
/** Penguin `i` of `n`, one after the other, each run `everyS * n` seconds apart; `hurry` 0 to 1 sends them on faster. */
export function sliderAt(i: number, n: number, t: number, everyS: number): SliderAt | null {
  const p = (((t / everyS + i) % n) + n) % n;
  if (p > 0.94) return null;
  const k = p / 0.94;
  if (k < 0.24)
    return {
      along: k * 0.5,
      belly: false,
      up: 0.12 * Math.abs(Math.sin(k * 90)),
      splash: 0,
      a: Math.min(1, k * 14),
    };
  if (k < 0.78) {
    const q = (k - 0.24) / 0.54;
    return {
      along: 0.12 + 0.88 * (1 - (1 - q) ** 1.6),
      belly: true,
      up: q < 0.06 ? 0.5 * Math.sin((q / 0.06) * Math.PI) : 0,
      splash: 0,
      a: 1,
    };
  }
  const q = (k - 0.78) / 0.22;
  const up = 1.1 * Math.sin(Math.min(1, q * 2) * Math.PI) - Math.max(0, q * 2 - 1) * 2;
  return {
    along: 1 + q * 0.1,
    belly: true,
    up,
    splash: q > 0.5 ? 1 - (q - 0.5) * 2 : 0,
    a: q > 0.6 ? 0 : 1,
  };
}

/** What a floating berg does on the swell: up (a share of its height) and roll (radians). */
export function swellAt(t: number, seed: number): { readonly up: number; readonly roll: number } {
  return { up: 0.02 * Math.sin(t * 0.5 + seed), roll: 0.02 * Math.sin(t * 0.37 + seed * 2.1) };
}

/** How brightly the hut's lamps burn: steady, with a dip now and then as the generator coughs. */
export function lampAt(t: number, seed = 0): number {
  const cough = Math.max(0, Math.sin(t * 0.7 + seed) - 0.985) * 40;
  return (
    Math.max(0.5, 1 - cough * (0.5 + 0.5 * Math.sin(t * 37))) *
    (0.96 + 0.04 * Math.sin(t * 3.1 + seed))
  );
}
