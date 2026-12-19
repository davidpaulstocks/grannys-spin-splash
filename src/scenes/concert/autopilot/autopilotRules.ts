/**
 * The autopilot's rules (pure, unit-tested). When a newcomer stops moving, the blaster sweeps its
 * stream across the quiet instruments one by one so the band keeps playing and the coins keep
 * flowing; any input hands control straight back. Numbers: autopilot.data.ts.
 */

import { AUTOPILOT, NEXT_RING } from './autopilot.data';

/** What decides whether the autopilot may help at all. */
export interface AutopilotGate {
  /** The Grand Finale (never helped). */
  readonly finale: boolean;
  /** This place's bandleader is already free (a replay). */
  readonly complete: boolean;
  /** Places the player has freed so far. */
  readonly completedPlaces: number;
  /** The place's position on the journey (0 = the Garden). */
  readonly placeIndex: number;
  /** How long this visit has been open, ms. */
  readonly openMs: number;
  /** An ad, pause or climax owns the stage, or the place is leaving. */
  readonly busy: boolean;
  /** A Dry-ling, thief, blocker, guest star or thrown musician is out. */
  readonly menace: boolean;
  /** A phone's own coach or tutorial is demonstrating the controls (it is given a longer wait). */
  readonly coaching: boolean;
}

/** True where the autopilot may run: a newcomer's first places, never in a finale, a replay or a menace. */
export function autopilotEligible(g: AutopilotGate): boolean {
  if (g.finale || g.complete || g.busy || g.menace) return false;
  if (g.completedPlaces >= AUTOPILOT.fewPlaces) return false;
  return g.placeIndex === 0 || g.openMs < AUTOPILOT.earlyPlaceMs;
}

/**
 * True while the NEXT ring shows: a place after the Garden, for a player with fewer than
 * `fewPlaces` freed, in its first `NEXT_RING.showMs`, with no menace, ad or climax up.
 */
export function nextRingShows(g: AutopilotGate): boolean {
  if (g.finale || g.complete || g.busy || g.menace || g.placeIndex < 1) return false;
  return g.completedPlaces < AUTOPILOT.fewPlaces && g.openMs < NEXT_RING.showMs;
}

/** The id of the quietest instrument still short of `doneShare` (the first on a tie), or null when all are done. */
export function quietestId(candidates: readonly SweepCandidate[]): number | null {
  let best: SweepCandidate | null = null;
  for (const c of candidates) {
    if (c.charge >= NEXT_RING.doneShare) continue;
    if (!best || c.charge < best.charge - 1e-6) best = c;
  }
  return best?.id ?? null;
}

/**
 * True when an eligible player has been still long enough for the blaster to take over: 2.5 s, or
 * longer while a phone's own coach is demonstrating how to play (it gets its turn first).
 */
export function autopilotStarts(eligible: boolean, idleMs: number, coaching = false): boolean {
  return eligible && idleMs >= (coaching ? AUTOPILOT.coachIdleMs : AUTOPILOT.idleMs);
}

/** An instrument the stream could visit. */
export interface SweepCandidate {
  readonly id: number;
  readonly x: number;
  readonly y: number;
  /** Speed as a share of full, 0 to 1. */
  readonly charge: number;
}

/**
 * The instrument to water next: the current one is kept for at least `dwellMinMs`, and until it is
 * full or `dwellMaxMs` has passed; then the quietest of the others (the one nearest the current on
 * a tie). Null when there is nobody to water.
 */
export function pickSweepTarget(
  candidates: readonly SweepCandidate[],
  currentId: number | null,
  dwellMs: number,
): number | null {
  if (candidates.length === 0) return null;
  const current = candidates.find((c) => c.id === currentId) ?? null;
  if (current) {
    if (candidates.length === 1) return current.id;
    const enough = dwellMs >= AUTOPILOT.dwellMaxMs || current.charge >= AUTOPILOT.fullShare;
    if (dwellMs < AUTOPILOT.dwellMinMs || !enough) return current.id;
  }
  const others = candidates.filter((c) => c.id !== current?.id);
  let best = others[0];
  for (const c of others) {
    if (!best) break;
    const quieter = c.charge < best.charge - 1e-6;
    const tie = Math.abs(c.charge - best.charge) <= 1e-6;
    const nearer =
      current !== null &&
      Math.hypot(c.x - current.x, c.y - current.y) <
        Math.hypot(best.x - current.x, best.y - current.y);
    if (quieter || (tie && nearer)) best = c;
  }
  return best?.id ?? null;
}

/** One frame of the aim's glide toward its target (exponential, frame-rate independent). */
export function glideToward(
  from: { readonly x: number; readonly y: number },
  to: { readonly x: number; readonly y: number },
  deltaMs: number,
): { x: number; y: number } {
  const k = 1 - Math.exp((-AUTOPILOT.glideRate * Math.max(0, deltaMs)) / 1000);
  return { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k };
}
