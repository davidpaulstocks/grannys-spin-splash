/**
 * The reveal as pure rules (docs/WIN_AND_WHEEL_PLAN_2026-12-31.md section 7): when each thing on the winner's
 * card appears, when it is claimed (its fuse runs out, or a press), and how the way into the world runs: over
 * the map in the jet, or straight into the card when the map is not to be had. Times are ms from the wheel's
 * landing; the lengths are the contract's (`reward.data.ts`).
 */

import { PRESS, type RewardTimes } from '../reward.data';
import { pressAct, type PressAct } from '../rewardRules';

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
export const smooth = (k: number): number => {
  const c = clamp01(k);
  return c * c * (3 - 2 * c);
};
/** Runs past 1 and settles. */
export const backOut = (k: number, over = 1.6): number => {
  const c = clamp01(k) - 1;
  return 1 + (over + 1) * c * c * c + over * c * c;
};

export const REVEAL = {
  /** The flight's first moment: the card tips back and the map shows in it (the map's own flight is the rest: 800, or 1,100 the first time). */
  tipMs: 100,
  /** The card's window on the map opens to the whole screen in this long. */
  windowMs: 180,
  /** The way in with no map (no panels, the lite wheel or reduced motion). */
  diveMs: 450,
  /** The theatre curtain closes over this much of the end, so the jet is seen first. */
  curtainMs: 280,
  /** With that curtain the flight is this share shorter: the world is changed and stood up behind the cloth in that time, inside the sequence's cap. */
  behindShare: 0.3,
  /** A hurried flight still takes this long from the press. */
  hurryMinMs: 160,
  /** From here of the map's flight the world's own painting comes up over it. */
  landFrom: 0.82,
  /** The gang pops up one after another. */
  gangStepMs: 80,
  gangPopMs: 220,
  /** The painting takes over from the small picture. */
  crossMs: 260,
  /** Coins rain this much longer than the confetti's burst in a golden world. */
  rainMs: 500,
  goldRainExtraMs: 400,
} as const;

/** How the player gets into the world. */
export type WayIn = 'map' | 'fade' | 'dive';
export type RevealBeat = 'pop' | 'fuse' | 'flight' | 'done';

/** The way in: `flight` is what the player's machine may be shown, `mapReady` whether the panels are in. */
export function wayIn(flight: 'map' | 'fade' | 'none', mapReady: boolean): WayIn {
  if (flight === 'fade') return 'fade';
  return flight === 'map' && mapReady ? 'map' : 'dive';
}

/** One reveal's clockwork. */
export class RevealRun {
  private _claimAt: number;
  private _claimed = false;
  private _way: WayIn = 'dive';
  /** Where the flight's progress was, and when, at the press that hurried it. */
  private _hurry: { at: number; k: number; end: number } | null = null;

  /** A curtain will close over the end of the flight. */
  private _behind = false;

  constructor(private readonly _t: RewardTimes) {
    this._claimAt = _t.popMs + _t.fuseMs;
  }

  /** When it was (or, untouched, will be) claimed. */
  get claimAt(): number {
    return this._claimAt;
  }

  get claimed(): boolean {
    return this._claimed;
  }

  get way(): WayIn {
    return this._way;
  }

  /** The whole flight's length, untouched. */
  get flightMs(): number {
    if (this._way !== 'map') return REVEAL.diveMs;
    return this._t.flightMs * (this._behind ? 1 - REVEAL.behindShare : 1);
  }

  /** When the next world begins. */
  get endAt(): number {
    return this._hurry?.end ?? this._claimAt + this.flightMs;
  }

  beat(ms: number): RevealBeat {
    if (!this._claimed) return ms < this._t.popMs ? 'pop' : 'fuse';
    return ms < this.endAt ? 'flight' : 'done';
  }

  /** The fuse has run out and nobody has claimed yet. */
  due(ms: number): boolean {
    return !this._claimed && ms >= this._claimAt;
  }

  /** Claimed at `ms`, by a press or by the fuse; the flight begins (`behind`: a curtain will close over its end). */
  claim(ms: number, way: WayIn, behind = false): void {
    if (this._claimed) return;
    this._behind = behind;
    this._claimed = true;
    this._claimAt = ms;
    this._way = way;
  }

  /** What a press at `ms` means now. A flight already hurried is left alone. */
  press(ms: number): PressAct {
    const beat = this.beat(ms);
    if (beat === 'done' || (beat === 'flight' && this._hurry)) return 'nothing';
    return pressAct(
      beat,
      ms - (beat === 'pop' ? 0 : beat === 'fuse' ? this._t.popMs : this._claimAt),
    );
  }

  /** The press that shortens the flight to 400 ms in all. */
  hurry(ms: number): void {
    if (this.beat(ms) !== 'flight' || this._hurry) return;
    const end = Math.min(
      this._claimAt + this.flightMs,
      Math.max(this._claimAt + PRESS.flightMs, ms + REVEAL.hurryMinMs),
    );
    this._hurry = { at: ms, k: this.flightK(ms), end };
  }

  /** The flight's progress, 0 to 1 (never back, and with no jump where it was hurried). */
  flightK(ms: number): number {
    if (!this._claimed) return 0;
    const h = this._hurry;
    if (h && ms >= h.at) return h.k + (1 - h.k) * clamp01((ms - h.at) / Math.max(1, h.end - h.at));
    return clamp01((ms - this._claimAt) / this.flightMs);
  }

  /** How much of the fuse is left, 1 to 0. */
  fuseLeft(ms: number): number {
    return 1 - clamp01((ms - this._t.popMs) / this._t.fuseMs);
  }
}

/** Everything on the card at `ms` (all shares, 0 to 1 unless they spring past it). */
export interface CardFrame {
  /** From the card on the wheel to its big size. */
  readonly swell: number;
  /** The wheel sinks away behind it. */
  readonly back: number;
  readonly name: number;
  readonly flag: number;
  readonly villain: number;
  readonly cage: number;
}

export function cardFrame(ms: number, popMs: number, reduced: boolean): CardFrame {
  const at = (from: number, len: number): number => (ms - from) / len;
  const spring = (k: number): number => (reduced ? smooth(k) : backOut(k, 1));
  return {
    swell: reduced ? smooth(at(0, popMs * 0.9)) : backOut(at(0, popMs * 0.9), 1.1),
    back: smooth(at(0, popMs * 0.7)),
    name: spring(at(popMs * 0.45, 200)),
    flag: spring(at(popMs * 0.75, 200)),
    villain: spring(at(popMs * 0.5, 280)),
    cage: spring(at(popMs * 0.7, 280)),
  };
}

/** Gang member `i` popping up along the edge, `ms` into a reveal whose pop is `popMs`. */
export function gangPop(ms: number, popMs: number, i: number, reduced: boolean): number {
  const k = (ms - popMs * 0.8 - i * REVEAL.gangStepMs) / REVEAL.gangPopMs;
  return reduced ? smooth(k) : backOut(k);
}

/** The flight over the map at `into` ms of a flight at progress `k`, `flightMs` long. */
export interface MapWindow {
  /** The card tipping back (0 to 1), the window opening (0: the card's picture, 1: the screen), the map's own flight, the world's painting coming up at the end. */
  readonly tip: number;
  readonly open: number;
  readonly fly: number;
  readonly land: number;
}

export function mapWindow(k: number, flightMs: number): MapWindow {
  const ms = k * flightMs;
  const fly = clamp01((ms - REVEAL.tipMs) / Math.max(1, flightMs - REVEAL.tipMs));
  return {
    tip: smooth(ms / REVEAL.tipMs),
    open: smooth((ms - REVEAL.tipMs * 0.6) / REVEAL.windowMs),
    fly,
    land: smooth((fly - REVEAL.landFrom) / (0.97 - REVEAL.landFrom)),
  };
}

/** The way into the card itself: how big it is (0: as it stands, 1: its picture covers the screen) and how much of the full painting has taken over. */
export function diveFrame(k: number): { readonly grow: number; readonly land: number } {
  const c = clamp01(k);
  return { grow: c * c * c * 0.4 + c * c * 0.6, land: smooth((c - 0.55) / 0.4) };
}
