/** How things move Under the Sea, as sums of the time (pure, unit-tested): the net of light, the kelp's bend, the schools' way, a bubble's life, the far shape's crossing. */

const TAU = Math.PI * 2;

/** How far the corner (`i`, `j`) of the net has wandered from its place, in tiles: every tile that shares the corner agrees, so the net never tears. */
export function netCorner(i: number, j: number, t: number, wander: number, speed: number): readonly [number, number] {
  const a = i * 1.7 + j * 2.9;
  return [
    Math.sin(t * speed * 1.3 + a) * wander + Math.sin(t * speed * 0.7 + a * 1.9) * wander * 0.6,
    Math.cos(t * speed * 1.1 + a * 1.3) * wander + Math.sin(t * speed * 0.9 + a * 0.7) * wander * 0.6,
  ];
}

/** How much of the net shows at depth `z`: all of it near, none at its far edge and fading at its near one. */
export function netShare(z: number, far: number, near: number): number {
  const back = Math.max(0, Math.min(1, (z - far) / (0.55 * (near - far))));
  const front = Math.max(0, Math.min(1, (near - z) / 0.16));
  return back * back * (3 - 2 * back) * front;
}

/** How far aside a stalk of kelp stands at the share `k` of its height (in heights): its foot is fast. */
export function kelpBend(k: number, t: number, phase: number): number {
  return k * k * (0.1 * Math.sin(t * 0.55 + phase) + 0.045 * Math.sin(t * 1.25 + phase * 1.7 - k * 2.4)) + 0.018 * k * Math.sin(k * 7 + phase - t * 1.1);
}

/** Where fish `i` of a school of `n` is: `x` from -1 to 1 across its lap, `y` about its line (in fish heights), which way it looks. */
export function fishAt(i: number, n: number, t: number, lapS: number, at: number): { readonly x: number; readonly y: number; readonly way: 1 | -1; readonly turn: number } {
  const lag = (i / n) * 0.055 + 0.004 * Math.sin(i * 5.1);
  const p = (((t / lapS + at - lag * Math.sign(lapS)) % 1) + 1) % 1;
  const y = ((i * 7) % n) / n - 0.5;
  return {
    x: Math.cos(p * TAU),
    y: y * 7.5 + Math.sin(t * 1.4 + i * 1.9) * 0.5 + Math.sin(p * TAU * 2) * 3,
    way: Math.sin(p * TAU) * lapS > 0 ? -1 : 1,
    turn: Math.sin(t * 6 + i * 2.3) * 0.09,
  };
}

/** Bubble `i` of `n` in a string: how far up it is (0 to 1), its size (0 to 1), how far aside (in sizes), how much shows. */
export function bubbleAt(i: number, n: number, t: number, lifeS: number): { readonly up: number; readonly size: number; readonly side: number; readonly a: number } {
  const p = (((t / lifeS + i / n + 0.031 * Math.sin(i * 9.7)) % 1) + 1) % 1;
  const round = Math.floor(t / lifeS + i / n);
  const big = 0.55 + 0.45 * Math.abs(Math.sin(i * 3.3 + round * 1.9));
  return { up: p, size: big * (0.45 + 0.55 * p), side: Math.sin(p * 16 + i) * 0.8, a: Math.min(1, p / 0.08) * Math.min(1, (1 - p) / 0.16) };
}

/** Where the far shape is: from -1 to 1 as it crosses, or null while it is away. */
export function crossing(t: number, crossS: number, restS: number): number | null {
  const p = (t + restS * 0.4) % (crossS + restS);
  return p < crossS ? (p / crossS) * 2 - 1 : null;
}
