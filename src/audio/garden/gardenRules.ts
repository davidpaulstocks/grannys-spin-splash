/** The Garden's sound as pure rules (unit-tested): depth to filter, gain and reverb, the whoosh's length, the creature's voice, the voice budget, the cricket count. */

import {
  AMBIENCE,
  CREATURE_VOICES,
  DEPTH_CLEAR,
  DEPTH_MIX,
  WHOOSH,
  type CreatureVoice,
} from './garden.data';

export type ArcBand = 'lob' | 'throw' | 'zinger';

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/** `?sound=0` in the address turns it off (only where test links work). */
export function soundSwitchedOff(search: string): boolean {
  return /[?&]sound=0(&|$)/.test(search);
}

export interface DepthMix {
  /** The dry hit's gain multiple. */
  readonly gain: number;
  /** Low-pass cutoff, Hz (open when near). */
  readonly lowpassHz: number;
  /** Reverb send, 0 to 1. */
  readonly wet: number;
  /** A thump is added (the back line's big splash). */
  readonly thump: boolean;
  /** Whether the hit goes through the far chain at all. */
  readonly far: boolean;
}

/** How a bomb landing at depth `u` (0 near, 1 the back fence) sounds; `clear` keeps the re-voiced hits' click and level. */
export function depthMix(u: number, clear = false): DepthMix {
  const m = clear ? DEPTH_CLEAR : DEPTH_MIX;
  const d = clamp01(u);
  const back = d >= DEPTH_MIX.backFrom;
  const far = d >= DEPTH_MIX.dryBelow;
  const k = far ? (d - DEPTH_MIX.dryBelow) / (1 - DEPTH_MIX.dryBelow) : 0;
  const gain = 1 + (m.farGain - 1) * d;
  const hz = DEPTH_MIX.nearHz * Math.pow(m.farHz / DEPTH_MIX.nearHz, d);
  return {
    gain: back ? gain * m.backGain : gain,
    lowpassHz: far ? hz : DEPTH_MIX.nearHz,
    wet: far ? m.farWet * k : 0,
    thump: back,
    far,
  };
}

/** The whoosh of a throw of `band` that flies `flightS` seconds with a pull of `power` (null for a tap, which throws at middling strength). */
export function whooshFor(
  band: ArcBand,
  flightS: number,
  power: number | null,
): { f0: number; f1: number; q: number; gain: number; lenS: number } {
  const row = WHOOSH[band];
  const p = power === null ? 0.5 : clamp01(power);
  return {
    f0: row.f0,
    f1: row.f1,
    q: row.q,
    gain: row.gain * (1 + WHOOSH.perPower * p),
    lenS: Math.max(WHOOSH.minS, Math.min(WHOOSH.maxS, flightS)),
  };
}

/** The creature's own pop, if it has one. */
export const creatureVoiceOf = (id: string): CreatureVoice | null => CREATURE_VOICES[id] ?? null;

/** How many crickets chirp after `hits` splashes in the world: 0 (none) to 1 (all). */
export const cricketShare = (hits: number): number => clamp01(hits / AMBIENCE.cricketsFullAtHits);

/** A random wait between two bounds (`rand` 0 to 1). */
export const gapBetween = (bounds: readonly [number, number], rand: number): number =>
  bounds[0] + (bounds[1] - bounds[0]) * clamp01(rand);

/**
 * Counts the one-shots sounding (audio seconds): `admit` says whether a new one may start (`priority`
 * decides when the budget is full: only a louder-priority sound than the quietest running takes a place).
 */
export class VoiceBudget {
  private _live: { end: number; priority: number }[] = [];
  constructor(private readonly _cap: number) {}

  sounding(nowS: number): number {
    this._live = this._live.filter((v) => v.end > nowS);
    return this._live.length;
  }

  admit(nowS: number, lenS: number, priority: number): boolean {
    this._live = this._live.filter((v) => v.end > nowS);
    if (this._live.length >= this._cap) {
      const low = Math.min(...this._live.map((v) => v.priority));
      if (priority <= low) return false;
      const i = this._live.findIndex((v) => v.priority === low);
      this._live.splice(i, 1);
    }
    this._live.push({ end: nowS + lenS, priority });
    return true;
  }

  reset(): void {
    this._live = [];
  }
}

/** A queue of bombs thrown and not yet landed, so a landing finds the depth it was thrown to. */
export class LandingQueue {
  private _q: { u: number; at: number }[] = [];

  clear(): void {
    this._q = [];
  }

  /** A throw whose bomb will land at audio-clock second `at`, depth `u`. */
  push(u: number, at: number): void {
    this._q.push({ u: clamp01(u), at });
    if (this._q.length > 12) this._q.shift();
  }

  /** The depth of the landing nearest `nowS` within `tolS`, taken off the queue; null when none (a near hit is assumed). Old ones expire. */
  take(nowS: number, tolS = 0.5): number | null {
    this._q = this._q.filter((e) => e.at > nowS - 1.5);
    let best = -1;
    for (let i = 0; i < this._q.length; i++) {
      const d = Math.abs((this._q[i]?.at ?? Infinity) - nowS);
      if (d <= tolS && (best < 0 || d < Math.abs((this._q[best]?.at ?? Infinity) - nowS))) best = i;
    }
    if (best < 0) return null;
    return this._q.splice(best, 1)[0]?.u ?? null;
  }
}
