/** How far, and how long, the band steps back under a hit (docs/COMBAT_FEEL_2026-12-30.md, WP-C2). Pure. */

export interface Duck {
  /** The band's gain while ducked (1 is no duck). */
  readonly to: number;
  readonly holdS: number;
}

const db = (v: number): number => 10 ** (v / 20);
export const DUCKS = {
  /** A kill, or a hit on a boss's weak point: 3 dB for a beat's front. */
  kill: { to: db(-3), holdS: 0.15 },
  /** A boss's last blow: the band is already holding its breath; what still rings steps right back. */
  last: { to: db(-12), holdS: 0.25 },
} as const satisfies Record<string, Duck>;

/** The time constants of the fall and the return (s). */
export const DUCK_IN_S = 0.004;
export const DUCK_OUT_S = 0.07;

/** The duck in force: its gain and the audio time it lets go. */
export interface DuckState {
  readonly to: number;
  readonly until: number;
}

/** A new duck at `nowS` over the one in force: ducks never add up, the deeper wins and the later end holds. */
export function nextDuck(cur: DuckState | null, duck: Duck, nowS: number): DuckState {
  const until = nowS + duck.holdS;
  if (!cur || cur.until <= nowS) return { to: duck.to, until };
  return { to: Math.min(cur.to, duck.to), until: Math.max(cur.until, until) };
}
