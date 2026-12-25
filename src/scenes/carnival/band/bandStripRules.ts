/**
 * The whole-band strip's pure rules (unit-tested): which part of the 25 the window shows, what each
 * musician is (freed, the captive being fought for, or still ahead), where every slot and the two "+N"
 * pills stand for a view, how the first show's tour pans along the band, and who was freed since the
 * strip was last built.
 */

import { STRIP, STRIP_LOOK, STRIP_POP, STRIP_TAP, STRIP_TOUR } from './bandStrip.data';

export type SlotState = 'freed' | 'captive' | 'locked';

/** The first journey index the window shows, for `n` musicians, the place `current` and a window of `w`. */
export function windowStart(n: number, current: number, w: number): number {
  const size = Math.min(w, n);
  return Math.max(0, Math.min(n - size, current - Math.floor(size / 2)));
}

/** What the musician at journey index `i` is. The place being played is the captive unless already freed (a replay). */
export function slotState(i: number, current: number, freed: ReadonlySet<number>): SlotState {
  if (freed.has(i)) return 'freed';
  return i === current ? 'captive' : 'locked';
}

/** How see-through a musician still ahead is, `ahead` places past the one being played (1 the next). */
export function lockedAlpha(ahead: number): number {
  const L = STRIP_LOOK;
  return Math.max(L.lockedFloor, L.lockedAlpha - Math.max(0, ahead - 1) * L.lockedFadeStep);
}

export interface StripView {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  readonly portrait: boolean;
}

export interface StripGeom {
  readonly portrait: boolean;
  readonly face: number;
  readonly pill: number;
  readonly window: number;
  /** Centre of window slot `k` is `first + k * step` (a vector: up the edge upright, rightwards sideways). */
  readonly first: { readonly x: number; readonly y: number };
  readonly step: { readonly x: number; readonly y: number };
  /** The "+N" pills before the window's first slot and after its last. */
  readonly pre: { readonly x: number; readonly y: number };
  readonly post: { readonly x: number; readonly y: number };
  /** The press zone: a rectangle round the whole strip, at least `STRIP_TAP.minPx` thick. */
  readonly zone: { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
}

/** Where the strip stands in view `v`. */
export function stripGeom(v: StripView): StripGeom {
  const S = v.portrait ? STRIP.portrait : STRIP.landscape;
  const pitch = S.face + S.gap;
  const lead = S.face / 2 + S.gap + S.pill / 2;
  if (v.portrait) {
    const x = v.right - S.side - S.face / 2;
    const pre = { x, y: v.bottom - S.bottom - S.pill / 2 };
    const first = { x, y: pre.y - lead };
    const post = { x, y: first.y - (S.window - 1) * pitch - lead };
    const thick = Math.max(S.face, STRIP_TAP.minPx);
    const top = post.y - S.pill / 2 - 6;
    const bot = pre.y + S.pill / 2 + 6;
    return {
      portrait: true,
      face: S.face,
      pill: S.pill,
      window: S.window,
      first,
      step: { x: 0, y: -pitch },
      pre,
      post,
      zone: { x: x - thick / 2, y: top, w: thick, h: bot - top },
    };
  }
  const y = v.bottom - S.bottom - S.face / 2;
  const post = { x: v.right - S.side - S.pill / 2, y };
  const last = post.x - lead;
  const first = { x: last - (S.window - 1) * pitch, y };
  const pre = { x: first.x - lead, y };
  const thick = Math.max(S.face, STRIP_TAP.minPx);
  const l = pre.x - S.pill / 2 - 6;
  const r = post.x + S.pill / 2 + 6;
  return {
    portrait: false,
    face: S.face,
    pill: S.pill,
    window: S.window,
    first,
    step: { x: pitch, y: 0 },
    pre,
    post,
    zone: { x: l, y: Math.min(y - thick / 2, v.bottom - thick), w: r - l, h: thick },
  };
}

/** The centre of window position `k` (fractional, or outside the window, during a slide or the tour). */
export function slotAt(g: StripGeom, k: number): { x: number; y: number } {
  return { x: g.first.x + k * g.step.x, y: g.first.y + k * g.step.y };
}

/** How visible a slot at window position `k` is: 1 inside, fading to nothing over the slot past either end. */
export function windowFade(k: number, w: number): number {
  const out = Math.max(-0.5 - k, k - (w - 0.5));
  if (out <= -0.5) return 1;
  return Math.max(0, Math.min(1, 0.5 - out));
}

/**
 * The first show's tour, `t` ms in (null outside it), for a window of `w`: the zoom the strip wears, the
 * window position of a wave that runs along the band rattling each cage as it passes (from before the
 * first slot to past the last), and the swell of the "+N" pill at the far end once the wave reaches it.
 */
export function tourAt(
  t: number,
  w: number,
  zoom: number = STRIP_TOUR.zoom.portrait,
): { zoom: number; wave: number; pill: number } | null {
  const T = STRIP_TOUR;
  if (t < 0 || t >= T.ms) return null;
  const k = t / T.ms;
  const ease = (x: number): number => x * x * (3 - 2 * x);
  const zoomIn = Math.max(0, Math.min(1, k / 0.14, (1 - k) / 0.14));
  const run = Math.min(1, k / T.waveShare);
  const after = k <= T.waveShare ? 0 : (k - T.waveShare) / (1 - T.waveShare);
  return {
    zoom: 1 + (zoom - 1) * ease(zoomIn),
    wave: -1 + run * (w + 1),
    pill: after > 0 ? Math.sin(Math.min(1, after / 0.7) * Math.PI) : 0,
  };
}

/** The journey indices freed now that were not when the strip was last built (none the first time a session builds it). */
export function newlyFreed(before: ReadonlySet<number> | null, now: ReadonlySet<number>): number[] {
  if (!before) return [];
  return [...now].filter((i) => !before.has(i)).sort((a, b) => a - b);
}

/** Whether point (`x`, `y`) is in the strip's press zone. */
export function inZone(g: StripGeom, x: number, y: number): boolean {
  const z = g.zone;
  return x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h;
}

/** What the rattle of one face needs to know. */
export interface RattleAsk {
  /** The strip's clock, ms. */
  readonly ms: number;
  /** Its window position. */
  readonly k: number;
  /** Behind bars now (the captive, one still ahead, or one just freed before its pop). */
  readonly caged: boolean;
  readonly captive: boolean;
  /** Freed at the last place and not yet popped. */
  readonly fresh: boolean;
  /** The tour's wave position, or null outside the tour. */
  readonly wave: number | null;
}

/** A caged face's rattle, about -1 to 1 (0 at rest): the tour's wave, the shake before a pop, the captive's now and then. */
export function rattleAt(a: RattleAsk): number {
  const R = STRIP_LOOK.rattle;
  if (!a.caged) return 0;
  if (a.wave !== null) {
    const near = 1 - Math.min(1, Math.abs(a.k - a.wave) / 0.9);
    return near > 0 ? Math.sin(a.ms / 24) * near * 1.3 : 0;
  }
  if (a.fresh) {
    const u = (a.ms - (STRIP_POP.popAtMs - R.ms)) / R.ms;
    return u >= 0 && u < 1 ? Math.sin(u * Math.PI * 8) * 1.4 : 0;
  }
  if (!a.captive) return 0;
  const since = a.ms - R.firstMs;
  if (since < 0) return 0;
  const u = (since % R.everyMs) / R.ms;
  return u < 1 ? Math.sin(u * Math.PI * 6) * (1 - u) : 0;
}
