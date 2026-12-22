/**
 * The tempo lock (pure, unit-tested): the game's pace follows the rolling median gap between the
 * player's presses, between a floor and a ceiling, eased slowly; reactions run as long as the pace
 * is slow. Fuses, gags and drops run on wall-clock time and never read this.
 */

import {
  EASE_PER_S,
  FAST_INTERVAL_MS,
  HOLD_AFTER_MS,
  MIN_GAP_MS,
  MIN_INTERVALS,
  MIN_SPAN_MS,
  PACE_CEILING,
  PACE_FLOOR,
  REACTION_SCALE_MAX,
  REACTION_SCALE_MIN,
  SLOW_INTERVAL_MS,
  TEMPO_WINDOW_MS,
} from './tempo.data';

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/** The pace a steady press every `intervalMs` asks for (log-spaced between the fast and slow gaps). */
export function paceForInterval(intervalMs: number): number {
  const t = Math.log(intervalMs / FAST_INTERVAL_MS) / Math.log(SLOW_INTERVAL_MS / FAST_INTERVAL_MS);
  return PACE_CEILING + (PACE_FLOOR - PACE_CEILING) * clamp(t, 0, 1);
}

/** The median gap, ms, of the presses in the window, or null while there is not enough to believe. */
export function medianInterval(presses: readonly number[], nowMs: number): number | null {
  const live = presses.filter((p) => nowMs - p <= TEMPO_WINDOW_MS);
  if (live.length < MIN_INTERVALS + 1) return null;
  const last = live[live.length - 1] as number;
  if (nowMs - last > HOLD_AFTER_MS) return null;
  if (last - (live[0] as number) < MIN_SPAN_MS) return null;
  const gaps = live
    .slice(1)
    .map((p, i) => p - (live[i] as number))
    .sort((a, b) => a - b);
  const mid = gaps.length >> 1;
  return gaps.length % 2
    ? (gaps[mid] as number)
    : ((gaps[mid - 1] as number) + (gaps[mid] as number)) / 2;
}

/** One step of the pace toward `target`. */
export function easePace(pace: number, target: number, dtMs: number): number {
  return pace + (target - pace) * Math.min(1, (EASE_PER_S * dtMs) / 1000);
}

/** How much longer or shorter reactions and showpieces run at `pace`. */
export function reactionScaleFor(pace: number): number {
  return clamp(1 / pace, REACTION_SCALE_MIN, REACTION_SCALE_MAX);
}

/** The player's tempo: feed it presses and time. */
export class TempoModel {
  pace = 1;
  private _presses: number[] = [];

  /** A press at `nowMs`. */
  press(nowMs: number): void {
    const last = this._presses[this._presses.length - 1];
    if (last !== undefined && nowMs - last < MIN_GAP_MS) return;
    this._presses.push(nowMs);
    const cut = nowMs - TEMPO_WINDOW_MS;
    while (this._presses.length > 0 && (this._presses[0] as number) < cut) this._presses.shift();
  }

  /** Advances by `dtMs`; `nowMs` is the same clock the presses used. */
  update(dtMs: number, nowMs: number): number {
    const gap = medianInterval(this._presses, nowMs);
    if (gap !== null) this.pace = easePace(this.pace, paceForInterval(gap), dtMs);
    return this.pace;
  }

  reset(): void {
    this._presses = [];
    this.pace = 1;
  }
}
