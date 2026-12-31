/**
 * The uplifted wheel as pure rules (unit-tested): the layout of a very big wheel of which only the top
 * arc shows (so each world's picture can be large and named), where each card stands as the wheel turns,
 * which one is under the pointer and how much it swells, the spin's angle, and which world each card
 * shows while it spins (other worlds pass by as a blur, out of sight, and the ring's own eight are back
 * on the cards before they can be read). Cards ride the rim upright, like a big wheel's gondolas, so
 * their names always read.
 */

import { UPLIFT_TIME, SPIN_TURNS, IDLE_SPEED, type WheelTimes } from './wheel.data';

export const TAU = Math.PI * 2;
const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/** The part of the screen the wheel may use (logical px). */
export interface Screen {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

/** Where everything of the wheel stands, for a screen and a ring of `n`. */
export interface WheelLayout {
  readonly portrait: boolean;
  readonly cx: number;
  /** The ring's centre (below the screen's middle on a phone: only the top arc shows). */
  readonly cy: number;
  readonly rc: number;
  readonly cardW: number;
  readonly cardH: number;
  readonly plateH: number;
  readonly bannerY: number;
  readonly bannerSize: number;
  readonly busY: number;
  readonly busSize: number;
  readonly hubR: number;
}

/** Cards' picture aspect (the worlds' small pictures are 16:9). */
export const CARD_ASPECT = 9 / 16;
/** The swell of the card under the pointer and the size the others shrink to (shares of its size). */
export const CARD_SWELL = 1.25;
export const CARD_REST = 0.82;

/** The layout for `screen` and `n` segments (`earned`: the pointer is about 1.3 times as big). */
export function wheelLayout(s: Screen, n: number, earned = false): WheelLayout {
  const W = s.right - s.left;
  const H = s.bottom - s.top;
  const portrait = H > W;
  const cardW = portrait ? Math.min(W * 0.62, 480) : Math.min(H * 0.52, W * 0.34);
  const cardH = cardW * CARD_ASPECT;
  const plateH = cardH * 0.3;
  const seg = TAU / Math.max(2, n);
  const rc = Math.max(cardW * 1.2, (cardW * 1.06) / (2 * Math.sin(Math.min(Math.PI / 2, seg / 2))));
  const busSize = (portrait ? W * 0.2 : H * 0.15) * (earned ? (portrait ? 1.3 : 1.2) : 1);
  const bannerSize = portrait ? Math.min(78, W * 0.108) : Math.min(76, H * 0.105);
  const bannerY = s.top + H * (portrait ? 0.105 : 0.09);
  const busY = s.top + H * (portrait ? (earned ? 0.215 : 0.2) : earned ? 0.21 : 0.19) + busSize * 0.1;
  const half = ((cardH + plateH) * CARD_SWELL) / 2;
  const cy = busY + busSize / 2 + half + (portrait ? 14 : 6) + rc;
  return {
    portrait,
    cx: (s.left + s.right) / 2,
    cy,
    rc,
    cardW,
    cardH,
    plateH,
    bannerY,
    bannerSize,
    busY,
    busSize,
    hubR: rc * 0.2,
  };
}

/** Segment `i`'s angle from the pointer when the wheel has turned `angle` (-pi to pi; 0 is under the pointer). */
export function relAngle(i: number, n: number, angle: number): number {
  const a = (((i * (TAU / n) + angle) % TAU) + TAU) % TAU;
  return a > Math.PI ? a - TAU : a;
}

/** Where segment `i`'s card stands (the card's own centre, upright) with the wheel turned `angle`. */
export function cardPos(i: number, n: number, angle: number, l: WheelLayout): { x: number; y: number } {
  const a = i * (TAU / n) + angle;
  return { x: l.cx + Math.sin(a) * l.rc, y: l.cy - Math.cos(a) * l.rc };
}

/** The segment nearest the pointer. */
export function nearest(n: number, angle: number): number {
  let best = 0;
  let d = Infinity;
  for (let i = 0; i < n; i++) {
    const r = Math.abs(relAngle(i, n, angle));
    if (r < d) {
      d = r;
      best = i;
    }
  }
  return best;
}

/** How near the pointer a card is, 0 (a segment or more away) to 1 (under it), smooth. */
export function nearness(rel: number, n: number): number {
  const k = 1 - clamp01(Math.abs(rel) / ((TAU / n) * 0.9));
  return k * k * (3 - 2 * k);
}

/** A card's scale: resting size, swelling to `CARD_SWELL` under the pointer. */
export const cardScale = (rel: number, n: number): number =>
  CARD_REST + (CARD_SWELL - CARD_REST) * nearness(rel, n);

const easeOutCubic = (k: number): number => 1 - Math.pow(1 - k, 3);

/** Whole turns the spin makes before it lands. */
export const UPLIFT_TURNS = SPIN_TURNS + 1;

/** The angle that puts `winner` under the pointer, past `from` by at least `UPLIFT_TURNS` whole turns. */
export function upliftLanding(n: number, winner: number, from: number): number {
  const base = -winner * (TAU / n);
  return base + Math.ceil((from + UPLIFT_TURNS * TAU - base) / TAU) * TAU;
}

/** The wheel's angle at beat time `wt` (ms): a slow drift, then a long turn easing out to the winner. */
export function upliftAngle(
  wt: number,
  n: number,
  winner: number,
  times: WheelTimes = UPLIFT_TIME,
): number {
  if (wt <= times.idleMs) return (IDLE_SPEED * Math.max(0, wt)) / 1000;
  const from = (IDLE_SPEED * times.idleMs) / 1000;
  return from + (upliftLanding(n, winner, from) - from) * easeOutCubic(clamp01((wt - times.idleMs) / times.spinMs));
}

/** Where in the spin (0 to 1) the cards are all back on the ring's own worlds. */
export const SETTLE_AT = 0.4;
/** Past this the ring's own worlds are shown on every card whatever happens. */
export const FORCE_AT = 0.9;

/** True when a card centred at (x, y) is out of sight (so its picture can change without being seen). */
export function isHidden(x: number, y: number, l: WheelLayout, s: Screen): boolean {
  const mx = l.cardW * 0.62 * CARD_SWELL;
  const my = (l.cardH + l.plateH) * 0.6 * CARD_SWELL;
  return x + mx < s.left || x - mx > s.right || y + my < s.top || y - my > s.bottom;
}

/** The decoy world card `card` shows the `m`th time it is changed out of sight: one of `pool`, different from `not`. */
export function decoyId(card: number, m: number, pool: readonly string[], not: string): string {
  const len = Math.max(1, pool.length);
  for (let tries = 0; tries < len; tries++) {
    const id = pool[(card * 3 + m * 8 + tries) % len] ?? not;
    if (id !== not) return id;
  }
  return not;
}

/** What card `card` shows now: `shown` while spinning, changed to a decoy when it is out of sight early in the spin, to the ring's world once settled. */
export function nextShown(c: {
  readonly card: number;
  readonly ringId: string;
  readonly shown: string;
  readonly swaps: number;
  readonly hidden: boolean;
  readonly spinK: number;
  readonly pool: readonly string[];
}): { readonly id: string; readonly swaps: number } {
  if (c.spinK >= FORCE_AT || (c.hidden && c.spinK >= SETTLE_AT)) return { id: c.ringId, swaps: c.swaps };
  if (c.hidden && c.spinK > 0 && c.spinK < SETTLE_AT)
    return { id: decoyId(c.card, c.swaps, c.pool, c.shown), swaps: c.swaps + 1 };
  return { id: c.shown, swaps: c.swaps };
}

/** The winner card's swell as it lands (0 to 1 through the landing: a pop past `CARD_SWELL` and a settle, as a multiple of it). */
export function landPop(k: number): number {
  const c = clamp01(k);
  return c < 0.55 ? 1 + 0.22 * Math.sin((c / 0.55) * (Math.PI / 2)) : 1.22 - 0.1 * ((c - 0.55) / 0.45);
}

/** A warm colour of its own for a world whose small picture is not in yet, so a card is never an empty box (the same id always gets the same one). */
export function placeholderColour(id: string): number {
  let h = 7;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 360;
  const f = (n: number): number => {
    const k = (n + h / 30) % 12;
    const a = 0.45 * Math.min(0.62, 1 - 0.62);
    return Math.round(255 * (0.62 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return (f(0) << 16) | (f(8) << 8) | f(4);
}
