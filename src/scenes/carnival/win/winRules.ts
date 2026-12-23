/**
 * The end-of-place moment as pure rules (unit-tested): where every part is at a given time, what a
 * skip does, the stars a place is won with and who stands in the band row.
 */

import { BAND, STAMP_AT_MS, STARS, WIN, WIN_LOOK } from './win.data';

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const smooth = (k: number): number => k * k * (3 - 2 * k);

/** The moment's clock: `t` ms in; a skip moves the dive to now and shortens it. */
export interface WinClock {
  t: number;
  diveAtMs: number;
  diveMs: number;
  skipped: boolean;
}

export function newWinClock(): WinClock {
  return { t: 0, diveAtMs: WIN.diveAtMs, diveMs: WIN.diveMs, skipped: false };
}

/** A press: from the guard on (and before the dive) it skips to the dive, which then runs short. Returns whether it did. */
export function skipWin(c: WinClock): boolean {
  if (c.skipped || c.t < WIN.skipGuardMs || c.t >= c.diveAtMs) return false;
  c.skipped = true;
  c.diveAtMs = c.t;
  c.diveMs = WIN.skipDiveMs;
  return true;
}

/** Where everything is at the clock's time. Every `k` runs 0 to 1. */
export interface WinFrame {
  /** The singer's size as it pops (overshoots, settles at 1). */
  pop: number;
  /** Stars landed so far (0 to 3). */
  stars: number;
  /** The coin tally's share counted. */
  tally: number;
  /** The flash's strength (1 at the snap, fading). */
  flash: number;
  /** The singer is a sticker (from the snap on). */
  sticker: boolean;
  /** The sticker's flight to the band, and whether it has landed. */
  fly: number;
  stamped: boolean;
  /** Ms since it landed (0 before). */
  sinceStampMs: number;
  cardIn: number;
  villain: number;
  bloom: number;
  bus: number;
  dive: number;
  /** The band row leaving (0 there, 1 gone). */
  rowOut: number;
  done: boolean;
}

/** The frame at clock `c`. A skipped moment has everything before the dive already finished. */
export function winFrame(c: WinClock): WinFrame {
  const t = c.t;
  const s = c.skipped;
  const span = (from: number, ms: number): number => (s ? 1 : clamp01((t - from) / ms));
  const sinceDive = t - c.diveAtMs;
  return {
    pop: popScale(clamp01(t / WIN.popMs)),
    stars: s ? 3 : WIN.starAtMs.filter((at) => t >= at).length,
    tally: s ? 1 : smoothOut(clamp01((t - WIN.tallyFromMs) / (WIN.tallyToMs - WIN.tallyFromMs))),
    flash: s ? 0 : t < WIN.snapAtMs ? 0 : Math.max(0, 1 - (t - WIN.snapAtMs) / WIN.flashMs),
    sticker: s || t >= WIN.snapAtMs,
    fly: smooth(span(WIN.flyAtMs, WIN.flyMs)),
    stamped: s || t >= STAMP_AT_MS,
    sinceStampMs: s ? Math.max(sinceDive, t - STAMP_AT_MS) : Math.max(0, t - STAMP_AT_MS),
    cardIn: smoothOut(span(0, WIN.cardInMs)),
    villain: popScale(span(WIN.villainAtMs, WIN.villainPopMs)),
    bloom: smoothOut(span(STAMP_AT_MS, WIN.bloomMs)),
    bus: smooth(span(WIN.busAtMs, WIN.busMs)),
    dive: clamp01(sinceDive / c.diveMs),
    rowOut: clamp01(sinceDive / WIN.rowOutMs),
    done: sinceDive >= c.diveMs,
  };
}

function smoothOut(k: number): number {
  return 1 - (1 - k) * (1 - k);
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

/** The coins shown `k` of the way through the count. */
export function tallyShown(total: number, k: number): number {
  return Math.round(Math.max(0, total) * clamp01(k));
}

/** The stars a place is won with: one fewer for each round its villain won (a knock-out, or a fight he outlasted). */
export function starsFor(losses: number): number {
  return Math.max(STARS.least, STARS.most - Math.max(0, Math.floor(losses)));
}

export type SlotRole = 'freed' | 'missed' | 'new' | 'next' | 'later';

/** One place in the band row: which place (its journey index) and how it is shown. */
export interface RowSlot {
  readonly index: number;
  readonly role: SlotRole;
}

/**
 * Who stands in the row when place `k` is freed: up to `lead` of the places before it, itself, then
 * the places after it until the row holds `size` (at most `maxAfter` of them, when given). The first
 * place after it is the next to free (it waits in a cage). `freed` says which earlier places are in
 * the album; one that is not is shown as a gap in the band.
 */
export function rowPlan(
  k: number,
  freed: ReadonlySet<number>,
  size: number,
  maxAfter = size,
  total: number = BAND.total,
  lead: number = BAND.lead,
): RowSlot[] {
  const at = Math.min(total - 1, Math.max(0, Math.floor(k)));
  const slots: RowSlot[] = [];
  for (let i = Math.max(0, at - lead); i < at; i++)
    slots.push({ index: i, role: freed.has(i) ? 'freed' : 'missed' });
  slots.push({ index: at, role: 'new' });
  const room = Math.min(maxAfter, size - slots.length);
  for (let i = at + 1; i <= Math.min(total - 1, at + room); i++)
    slots.push({ index: i, role: i === at + 1 ? 'next' : 'later' });
  return slots;
}

/** How a figure in the band row is drawn: in its own colours, or as an ink shadow this solid. */
export interface SlotLook {
  readonly shadow: boolean;
  readonly alpha: number;
}

/**
 * The look of a place in the row before the stamp (`stamped` false) and after it. The singer just
 * won waits as a faint shadow of itself where its sticker will land, so its place is never an
 * empty card (QA, 2026-12-23: a blank white tile showed at the left of the desktop row).
 */
export function slotLook(role: SlotRole, stamped: boolean): SlotLook {
  if (role === 'freed' || (role === 'new' && stamped)) return { shadow: false, alpha: 1 };
  if (role === 'new') return { shadow: true, alpha: WIN_LOOK.waitAlpha };
  return { shadow: true, alpha: role === 'next' ? WIN_LOOK.nextAlpha : WIN_LOOK.shadeAlpha };
}

/** The counter's two numbers: before the stamp and after it. */
export function countBefore(freedCount: number, alreadyFreed: boolean): number {
  return alreadyFreed ? freedCount : Math.max(0, freedCount - 1);
}
