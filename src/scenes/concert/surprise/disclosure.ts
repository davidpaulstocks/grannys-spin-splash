/**
 * The disclosure gate (pure, unit-tested): during the first minutes of a session a new on-screen
 * element is let in only when the last one came at least a gap ago, and an element that is
 * earlier in the order and waiting goes first. Once an element has appeared it is always allowed.
 * After the window everything is allowed at once.
 */

import { DISCLOSURE_GAP_MS, DISCLOSURE_ORDER, DISCLOSURE_WINDOW_MS } from './disclosure.data';

/** One thing that can be disclosed. */
export type DisclosureKind = (typeof DISCLOSURE_ORDER)[number];

export class DisclosureGate {
  private readonly _seen = new Set<DisclosureKind>();
  private readonly _waiting = new Set<DisclosureKind>();
  private _lastAt = Number.NEGATIVE_INFINITY;

  constructor(
    private readonly _windowMs: number = DISCLOSURE_WINDOW_MS,
    private readonly _gapMs: number = DISCLOSURE_GAP_MS,
  ) {}

  /**
   * May `kind` be on screen at `nowMs` (live session time)? A true answer for a kind not seen before
   * counts as its appearance. The `event` kind repeats, so each true answer is a new appearance.
   */
  allow(kind: DisclosureKind, nowMs: number): boolean {
    const repeats = kind === 'event';
    if (!repeats && this._seen.has(kind)) return true;
    if (nowMs >= this._windowMs) return this._admit(kind, nowMs, repeats);
    const index = DISCLOSURE_ORDER.indexOf(kind);
    const earlierWaiting = DISCLOSURE_ORDER.some((k, i) => i < index && this._waiting.has(k));
    if (nowMs - this._lastAt < this._gapMs || earlierWaiting) {
      if (!repeats) this._waiting.add(kind);
      return false;
    }
    return this._admit(kind, nowMs, repeats);
  }

  /** True when `kind` has appeared already (no side effects). */
  seen(kind: DisclosureKind): boolean {
    return this._seen.has(kind);
  }

  /** When the last new element appeared, ms (negative infinity before any). */
  get lastAt(): number {
    return this._lastAt;
  }

  private _admit(kind: DisclosureKind, nowMs: number, repeats: boolean): boolean {
    if (!repeats) this._seen.add(kind);
    this._waiting.delete(kind);
    if (nowMs < this._windowMs) this._lastAt = nowMs;
    return true;
  }
}
