/**
 * The press watchdog's rules (pure, unit-tested; the owner, 2026-12-23: "tap, tap, tap, nothing
 * happens" for a few seconds on his phone). A control that takes a pointer (the sling's drag-back, the
 * mouse's press, a HUD button's claim) lets it go on that pointer's release. When the release is never
 * heard (the scene was paused under the finger, a layer above took it, a button was destroyed while
 * pressed) the pointer stayed taken and every later press on it was ignored. Here: a press or claim older
 * than `PRESS_STALE_MS` whose pointer is no longer down is stale and is let go; after a pause, any whose
 * pointer is up is let go at once (`maxAgeMs` 0). A pointer still held down is never taken away.
 */

/** A press or claim with no live pointer is let go after this long, ms. */
export const PRESS_STALE_MS = 3000;

/** The clock the watchdog and the claims share, ms (performance time; the date in a bare test). */
export function pressClock(): number {
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

/** Whether a press taken at `takenAt` is stale at `now`: its pointer is up and it is at least `maxAgeMs` old. */
export function isStale(
  takenAt: number,
  now: number,
  pointerDown: boolean,
  maxAgeMs = PRESS_STALE_MS,
): boolean {
  return !pointerDown && now - takenAt >= maxAgeMs;
}

/** The ids in `taken` (id to the time it was taken) that are stale at `now`, `down` saying which pointers are held. */
export function staleIds(
  taken: ReadonlyMap<number, number>,
  now: number,
  down: (id: number) => boolean,
  maxAgeMs = PRESS_STALE_MS,
): number[] {
  const out: number[] = [];
  for (const [id, at] of taken) if (isStale(at, now, down(id), maxAgeMs)) out.push(id);
  return out;
}

/** The one pointer a control is following, and since when. */
export class PressOwner {
  private _id: number | null = null;
  private _at = 0;

  /** The pointer followed, or null. */
  get id(): number | null {
    return this._id;
  }

  /** Starts following pointer `id` from `at` (the watchdog's clock). */
  take(id: number, at = pressClock()): void {
    this._id = id;
    this._at = at;
  }

  /** Stops following, whatever the pointer. */
  drop(): void {
    this._id = null;
  }

  /** True (and the press is dropped) when the pointer followed is stale at `now`. */
  dropIfStale(now: number, down: (id: number) => boolean, maxAgeMs = PRESS_STALE_MS): boolean {
    if (this._id === null || !isStale(this._at, now, down(this._id), maxAgeMs)) return false;
    this._id = null;
    return true;
  }
}

/**
 * Calls `fn` when the page loses the player (the window blurs or the tab hides): a press under way is then let go
 * with no throw, because its release may never be heard. Returns the remover. (A throw only ever follows a press, a pull's
 * release or a tap that was really heard.)
 */
export function onPageLeave(fn: () => void): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return () => undefined;
  const hidden = (): void => {
    if (document.hidden) fn();
  };
  window.addEventListener('blur', fn);
  document.addEventListener('visibilitychange', hidden);
  return () => {
    window.removeEventListener('blur', fn);
    document.removeEventListener('visibilitychange', hidden);
  };
}

/** Whether this release is the browser cancelling the touch (a system gesture, an alert) and not the player letting go: it throws nothing. */
export function releaseCancelled(p: { event?: { type?: string } | null }): boolean {
  const t = p.event?.type;
  return t === 'touchcancel' || t === 'pointercancel';
}
