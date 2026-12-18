/**
 * When a scene that is about to leave for another should stop waiting for the next scene's
 * pictures (pure, unit-tested). A show or the map drawn before its backdrop or the panel under the
 * camera has arrived looks like a blank white screen (the owner, 2026-12-08), so the scene
 * that is leaving holds on its last frame until the pictures are in, tries once more for any that
 * failed, and after ART_GATE_TIMEOUT_MS carries on with whatever there is (a world has a drawn
 * backdrop to fall back on).
 */

/** How long to hold for pictures, ms, before carrying on without them. */
export const ART_GATE_TIMEOUT_MS = 8000;

/** What to do now. */
export type GateStep = 'go' | 'wait' | 'retry' | 'timeout';

/**
 * The next step: `go` when nothing is missing; `timeout` when the time is up, or when a picture
 * failed twice; `retry` (once) when the loader has finished and a picture is still missing; else `wait`.
 */
export function gateStep(
  missing: number,
  elapsedMs: number,
  loading: boolean,
  retried: boolean,
  timeoutMs: number = ART_GATE_TIMEOUT_MS,
): GateStep {
  if (missing <= 0) return 'go';
  if (elapsedMs >= timeoutMs) return 'timeout';
  if (loading) return 'wait';
  return retried ? 'timeout' : 'retry';
}

/** A wait shorter than this, ms, is not worth a loading screen (it would only flash). */
export const GATE_SCREEN_AFTER_MS = 250;

/** True once a gate has waited long enough to show the loading screen. */
export function gateScreenDue(elapsedMs: number): boolean {
  return elapsedMs >= GATE_SCREEN_AFTER_MS;
}

/** How far through the wait is, 0 to 1: the share of `total` pictures that have arrived. */
export function gateProgress(total: number, missing: number): number {
  if (total <= 0) return 1;
  return Math.min(1, Math.max(0, (total - missing) / total));
}

/** The test link that delays one picture (`?slowart=<ms>`), so the loading screen can be seen. */
const SLOW_ART_PARAM = 'slowart';
/** The longest delay honoured, ms (a little under the gate's timeout, so the screen can still be left by the picture arriving). */
const SLOW_ART_MAX_MS = 7000;

/** The delay, ms, that `?slowart=` asks for, or 0 when it is absent or not a positive number. */
export function slowArtDelay(search: string): number {
  const raw = Number(new URLSearchParams(search).get(SLOW_ART_PARAM));
  if (!Number.isFinite(raw) || raw <= 0) return 0;
  return Math.min(raw, SLOW_ART_MAX_MS);
}
