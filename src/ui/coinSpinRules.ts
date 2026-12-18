/** The painted coin's two moving pieces, as pure rules: which spin frame to show and the counter coin's squash 'pop'. */

/** How many frames a spin cycle has: coin, turn, edge, turn. */
export const SPIN_FRAME_COUNT = 4;
/** How long one spin frame shows, ms (a full turn is four of these). */
export const SPIN_FRAME_MS = 90;
/** How long the counter coin's pop lasts, ms. */
export const POP_MS = 220;
/** The pop's squash: how much shorter and wider the coin gets at its lowest, and how far it overshoots back. */
export const POP_SQUASH = 0.28;
/** How much wider the coin gets for each unit it is squashed shorter, and how many half-turns the spring back makes. */
const WIDEN = 0.6;
const SPRING_TURNS = 1.5;
/** The share of the pop spent squashing before it springs back. */
export const POP_SQUASH_SHARE = 0.35;
/** The least time between two pops, ms, so a stream of tiny gains does not make the coin shiver. */
export const POP_MIN_GAP_MS = 120;

/** The spin frame (0 to 3) to show `elapsedMs` after a coin was thrown. */
export function spinIndex(elapsedMs: number): number {
  if (elapsedMs <= 0) return 0;
  return Math.floor(elapsedMs / SPIN_FRAME_MS) % SPIN_FRAME_COUNT;
}

/** The coin's scale factors `ageMs` into a pop: squashed flat and wide, then springing back past 1 and settling. */
export function popScale(ageMs: number): { readonly x: number; readonly y: number } {
  if (ageMs <= 0 || ageMs >= POP_MS) return { x: 1, y: 1 };
  const t = ageMs / POP_MS;
  let squash: number;
  if (t < POP_SQUASH_SHARE) {
    squash = POP_SQUASH * (t / POP_SQUASH_SHARE);
  } else {
    // Spring back from the squash through a small stretch to rest.
    const u = (t - POP_SQUASH_SHARE) / (1 - POP_SQUASH_SHARE);
    squash = POP_SQUASH * (1 - u) * Math.cos(u * Math.PI * SPRING_TURNS);
  }
  return { x: 1 + squash * WIDEN, y: 1 - squash };
}

/** True when a pop may start: the coins rose and the last pop is far enough back. */
export function shouldPop(previous: number, now: number, sinceLastPopMs: number): boolean {
  return now > previous && sinceLastPopMs >= POP_MIN_GAP_MS;
}
