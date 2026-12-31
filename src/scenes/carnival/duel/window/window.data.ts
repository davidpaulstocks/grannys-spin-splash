/** The look and the pace of the open window (package D2); what a hit takes is in `duel.data.ts`. */

export const WINDOW = {
  /** Dazed, he goes at this share of his speed: he hangs nearly still for the heavy blows. */
  moveScale: 0.15,
  /** His hearts stand in pairs, this much further apart from pair to pair, px. */
  pairGapPx: 20,
  /** A duel is long enough to lose patience in the later worlds: he waits at least this long, ms. */
  patienceMs: 100000,
  /** He opens: the gold ring that goes out from him. */
  ring: 3.4,
  /** The one sign that he is open: a bold gold ring on his weak point, in its radii, breathing by this share this often. */
  sign: { size: 1.45, breath: 0.1, hz: 2.5 },
} as const;

/** A hit on him while he is shut shows small: against an ordinary hit's stamp and knock back. */
export const SHUT_BLOW = { stamp: 0.55, recoil: 0.35, drops: 5, power: 0.7 } as const;
