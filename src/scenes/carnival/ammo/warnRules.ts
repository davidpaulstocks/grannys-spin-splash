/**
 * When and for which missiles the landing warning shows (pure, unit-tested). The owner found the
 * old arrows "there a lot" and not "a precise warning that a lunch is coming": they stood over every
 * missile that could hurt from the moment it left the boss's hand to the moment it crossed the play
 * line, two or three seconds each, so with a boss throwing every couple of seconds one was nearly
 * always up. Now:
 *  - only a missile that can hurt Granny AND comes down in her launcher zone gets a warning (a
 *    harmless one, or one landing far off to the side, gets none);
 *  - the warning starts a fixed lead before the impact (0.8 to 1.0 s, a little longer for a longer
 *    flight, never longer than the flight) and is tied to the missile: a ring on the spot it will
 *    hit that closes exactly as it arrives;
 *  - the arrow over the spot is shown only for the one or two most imminent, pops in at the start
 *    of the warning and fades within about half a second;
 *  - before any throw the boss "loads" it for the last 0.4 s of his wind-up.
 */

import type { FlightSpec, Pt } from './ammo.types';
import type { StageBox } from './ammoRules';

export const WARN = {
  /** The warning starts this share of the whole flight before impact, kept between the two leads, s. */
  leadShare: 0.45,
  leadMin: 0.8,
  leadMax: 1.0,
  /** At most this many rings at once (the jeopardy never has more than three threats in flight). */
  ringCap: 3,
  /** At most this many arrows at once (one on a slow phone). */
  arrowCap: 2,
  arrowCapLight: 1,
  /** An arrow holds full for this long after its warning starts, then fades over `arrowFadeS`, s. */
  arrowHoldS: 0.35,
  arrowFadeS: 0.2,
  /** The ring closes from this share of its size to this one. */
  ringFrom: 1.9,
  ringTo: 0.55,
  /** The launcher zone: below the play line and this far either side of Granny's hands (px, or share of the stage's width). */
  zone: { minPx: 150, share: 0.22 },
  /** The boss loads his throw over the last this-many ms of his wind-up. */
  loadMs: 400,
} as const;

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/** Seconds from leaving the boss to the impact. */
export const impactS = (f: FlightSpec): number => f.warnS + f.diveS;

/** How long before the impact the warning starts, s. */
export function leadS(f: FlightSpec): number {
  const total = impactS(f);
  return Math.min(total, clamp(total * WARN.leadShare, WARN.leadMin, WARN.leadMax));
}

/** When (s after leaving) the warning starts. */
export const warnStartS = (f: FlightSpec): number => impactS(f) - leadS(f);

/** The launcher zone's half-width for a stage, px. */
export const zoneHalf = (box: StageBox): number =>
  Math.max(WARN.zone.minPx, WARN.zone.share * (box.right - box.left));

/** True when `to` (where a missile comes down) is in the player's launcher zone round Granny's hands. */
export function inLauncherZone(to: Pt, hands: Pt, box: StageBox): boolean {
  return to.y >= box.lineY && Math.abs(to.x - hands.x) <= zoneHalf(box);
}

/** A missile as the warning rules read it. */
export interface WarnInput {
  readonly on: boolean;
  /** It can hurt and comes down in the launcher zone (decided as it is thrown). */
  readonly warn: boolean;
  readonly flight: FlightSpec;
  /** Seconds since it left. */
  readonly t: number;
}

/** One warning to draw this frame. */
export interface WarnNow {
  /** Which missile, as its index in the list given. */
  readonly index: number;
  /** Seconds left to the impact. */
  readonly left: number;
  /** 0 as the warning starts, 1 at the impact. */
  readonly k: number;
  /** The arrow's strength, 0 (none) to 1. */
  readonly arrow: number;
}

/** The arrow's strength `since` s after its warning started. */
export function arrowAlpha(since: number): number {
  if (since < 0) return 0;
  if (since <= WARN.arrowHoldS) return 1;
  return Math.max(0, 1 - (since - WARN.arrowHoldS) / WARN.arrowFadeS);
}

/** The warnings to show now, most imminent first (`light`: a slow phone, one arrow at most). */
export function warningsNow(list: readonly WarnInput[], light = false): WarnNow[] {
  const live: { index: number; left: number; since: number; lead: number }[] = [];
  list.forEach((m, index) => {
    if (!m.on || !m.warn) return;
    const start = warnStartS(m.flight);
    const end = impactS(m.flight);
    if (m.t < start || m.t >= end) return;
    live.push({ index, left: end - m.t, since: m.t - start, lead: end - start });
  });
  live.sort((a, b) => a.left - b.left);
  const arrows = light ? WARN.arrowCapLight : WARN.arrowCap;
  return live.slice(0, WARN.ringCap).map((w, i) => ({
    index: w.index,
    left: w.left,
    k: clamp(1 - w.left / Math.max(1e-6, w.lead), 0, 1),
    arrow: i < arrows ? arrowAlpha(w.since) : 0,
  }));
}

/** True on the frame a missile's warning starts (its tick sounds). */
export function warnBegan(f: FlightSpec, prevT: number, t: number): boolean {
  const s = warnStartS(f);
  return prevT < s && t >= s;
}

/** The ring's size share at warning progress `k`: it closes steadily onto the spot. */
export const ringShare = (k: number): number =>
  WARN.ringFrom + (WARN.ringTo - WARN.ringFrom) * clamp(k, 0, 1);

/** How far into the boss's "load" beat he is (0 before it, 1 at the throw) with `leftMs` of wind-up left. */
export function loadBeat(leftMs: number): number {
  if (leftMs <= 0) return 1;
  if (leftMs >= WARN.loadMs) return 0;
  return 1 - leftMs / WARN.loadMs;
}

/** The load beat at its peak: the held missile goes back and up (px), swells (share) and tilts (rad); it flashes over the first share. */
export const LOAD = { backPx: 22, upPx: 16, grow: 0.22, tilt: 0.35, flashShare: 0.18 } as const;

/** How the held missile is moved by the load beat with `leftMs` of wind-up left (all zero/one before it). */
export function loadPose(leftMs: number): {
  backPx: number;
  upPx: number;
  grow: number;
  tilt: number;
  flash: boolean;
} {
  const l = loadBeat(leftMs);
  return {
    backPx: LOAD.backPx * l,
    upPx: LOAD.upPx * l,
    grow: 1 + LOAD.grow * l,
    tilt: LOAD.tilt * l,
    flash: l > 0 && l < LOAD.flashShare,
  };
}
