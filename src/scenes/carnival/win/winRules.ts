/**
 * The end of a place and the welcome back as pure rules (unit-tested): where every part is at a
 * given time on their beat lists (`win.data.ts`), what a press does, the stars a place is won with and
 * the mark the next place wears on the card.
 */

import { JOURNEY, isMilestone } from '../progress/progressRules';
import { wheelFlies } from '../../../slowfight/wheelFlight';
import { upliftOn } from '../wheel/wheelUplift';
import {
  beatAt,
  beatTime,
  cueEnd,
  cueK,
  newBeatClock,
  onScreen,
  partWindows,
  skipToLast,
  totalMs,
  type BeatClock,
  type BeatSpec,
  type CueSpec,
} from './beatRules';
import {
  LAST_BEATS,
  LIGHT_BEATS,
  STARS,
  WELCOME_BEATS,
  WELCOME_CUES,
  UPLIFT_BEATS,
  WHEEL_BEATS,
  WELCOME_SKIP,
  WIN_BEATS,
  WIN_CUES,
  WIN_FADE_OUT,
  WIN_SKIP,
  type WinPart,
} from './win.data';

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const smooth = (k: number): number => k * k * (3 - 2 * k);
const smoothOut = (k: number): number => 1 - (1 - k) * (1 - k);

/** The moment's clock; `last` at the journey's end (no next place: it closes instead of flying on). */
export interface WinClock extends BeatClock {
  readonly last: boolean;
  /** The card beat is the wheel (see `wheel/`). */
  readonly wheel?: boolean;
}

export function newWinClock(last = false, wheel = false): WinClock {
  return { ...newBeatClock(), last, wheel: wheel && !last };
}

/** The clock at the end of the freed beat (a Big Win has played it). */
export function afterFreed(c: WinClock): WinClock {
  return { ...c, t: winBeats(c)[0]?.ms ?? 0 };
}

/** The beat list a clock plays. */
export function winBeats(c: {
  readonly last: boolean;
  readonly wheel?: boolean;
}): readonly BeatSpec<WinPart>[] {
  if (c.last) return LAST_BEATS;
  if (!c.wheel) return WIN_BEATS;
  return upliftOn() ? (wheelFlies() ? UPLIFT_BEATS : LIGHT_BEATS) : WHEEL_BEATS;
}

/** A press: from the guard on, before the flight, it skips to a short flight. Returns whether it did. */
export function skipWin(c: WinClock): boolean {
  return skipToLast(winBeats(c), c, WIN_SKIP.guardMs, WIN_SKIP.goMs);
}

/** Where everything is at the clock's time. Every number runs 0 to 1. */
export interface WinFrame {
  /** The beat on now. */
  readonly beat: string;
  /** The parts on screen now (the beat's own, and any still fading out). */
  readonly on: ReadonlySet<WinPart>;
  /** The singer's size as it pops out (overshoots, settles at 1), its travel there, its hop, and its drop into the pip. */
  readonly pop: number;
  readonly rise: number;
  readonly hop: number;
  readonly toPip: number;
  /** The one coin's flight to the counter. */
  readonly coin: number;
  /** The burst's star flashing out and fading. */
  readonly flash: number;
  /** The pip popping up; the singer has landed in it (the count has ticked); its one pulse; it leaving. */
  readonly pipIn: number;
  readonly ticked: boolean;
  readonly pulse: number;
  readonly pipOut: number;
  /** The map card: in, the villain on it, the colour of the place freed, the bus, the flight into it. */
  readonly cardIn: number;
  readonly villain: number;
  readonly bloom: number;
  readonly bus: number;
  readonly dive: number;
  /** At the journey's end: everything fading together. */
  readonly close: number;
  readonly skipped: boolean;
  readonly done: boolean;
}

/** The frame at clock `c`. A skipped moment has everything before the flight already finished. */
export function winFrame(c: WinClock): WinFrame {
  const beats = winBeats(c);
  const t = beatTime(beats, c, WIN_SKIP.goMs);
  const k = (cue: CueSpec): number => cueK(beats, cue, t);
  const q = WIN_CUES;
  return {
    beat: beatAt(beats, t).beat.id,
    on: onScreen(partWindows(beats, WIN_FADE_OUT), t),
    pop: popScale(k(q.pop)),
    rise: smoothOut(k(q.pop)),
    hop: k(q.hop),
    toPip: smooth(k(q.toPip)),
    coin: k(q.coin),
    flash: k(q.flash),
    pipIn: popScale(k(q.pipIn)),
    ticked: t >= cueEnd(beats, q.toPip),
    pulse: k(q.pulse),
    pipOut: k(q.pipOut),
    cardIn: smoothOut(k(q.cardIn)),
    villain: popScale(k(q.villain)),
    bloom: smoothOut(k(q.bloom)),
    bus: smooth(k(q.bus)),
    dive: k(q.dive),
    close: k(q.close),
    skipped: c.skippedAt !== null,
    done: t >= totalMs(beats),
  };
}

/** Ms of real time the flight (or the close) takes from now: its own length, or the short one after a skip. */
export function flightMs(c: WinClock): number {
  const beats = winBeats(c);
  return c.skippedAt !== null ? WIN_SKIP.goMs : (beats[beats.length - 1]?.ms ?? 0);
}

/** The welcome back's clock: its own short list; a press skips to the flight. */
export function newWelcomeClock(): BeatClock {
  return newBeatClock();
}

export function skipWelcome(c: BeatClock): boolean {
  return skipToLast(WELCOME_BEATS, c, WELCOME_SKIP.guardMs, WELCOME_SKIP.goMs);
}

/** The welcome back at one moment. */
export interface WelcomeFrame {
  readonly cardIn: number;
  readonly bus: number;
  readonly dive: number;
  /** The world's dimming (1 full, 0 none). */
  readonly dim: number;
  readonly done: boolean;
}

export function welcomeFrame(c: BeatClock): WelcomeFrame {
  const t = beatTime(WELCOME_BEATS, c, WELCOME_SKIP.goMs);
  const k = (cue: CueSpec): number => cueK(WELCOME_BEATS, cue, t);
  const dive = k(WELCOME_CUES.dive);
  return {
    cardIn: smoothOut(k(WELCOME_CUES.cardIn)),
    bus: smooth(k(WELCOME_CUES.bus)),
    dive,
    dim: clamp01(t / WELCOME_CUES.cardIn.ms) * (1 - dive),
    done: t >= totalMs(WELCOME_BEATS),
  };
}

/** A pop: up past full size and back to exactly 1 (0 at 0). */
export function popScale(k: number): number {
  const c = clamp01(k);
  if (c >= 1) return 1;
  const peak = 0.62;
  return c < peak ? (c / peak) * 1.16 : 1.16 - 0.16 * ((c - peak) / (1 - peak));
}

/** The dive's zoom at `k`: slow off the mark, then rushing in (1 to `zoom`). */
export function diveScale(k: number, zoom: number): number {
  const c = clamp01(k);
  return 1 + (zoom - 1) * c * c * c;
}

/** The next world's share of the picture at `k` of the dive: nothing for the first third, all of it by nine tenths. */
export function diveFade(k: number): number {
  return smooth(clamp01((k - 0.34) / 0.56));
}

/** The stars a place is won with: one fewer for each round its villain won (a knock-out, or a fight he outlasted). */
export function starsFor(losses: number): number {
  return Math.max(STARS.least, STARS.most - Math.max(0, Math.floor(losses)));
}

/** The pip's count before the singer lands: one less for a new singer, the same for one freed before. */
export function countBefore(freedCount: number, alreadyFreed: boolean): number {
  return alreadyFreed ? freedCount : Math.max(0, freedCount - 1);
}

/** What place `index` wears on a card: a gold record when it completes a band of five, the crown at the journey's end. */
export function placeMark(index: number, total: number = JOURNEY): 'record' | 'crown' | null {
  if (!isMilestone(index, total)) return null;
  return index === total - 1 ? 'crown' : 'record';
}
