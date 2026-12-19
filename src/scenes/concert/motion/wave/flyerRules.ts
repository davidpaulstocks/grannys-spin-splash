/**
 * The rules of the thrown musicians (pure, unit-tested): where a launch is at any moment, how a wave
 * is built (lobs whose peaks land on the beat, a dud or two among them), the combo, how a wave
 * ended, what it pays.
 */

import {
  CLEARED_BONUS_SHARE,
  CLEAN_BONUS_SHARE,
  COMBO_CAP,
  COMBO_WINDOW_MS,
  DUD_COST_SHARE,
  DUD_FROM_PLACE,
  FALLER_GRAVITY,
  GARDEN_LOB_UP_S,
  LOB_DRIFT_PX_S,
  LOB_GRAVITY,
  LOB_UP_S,
  NOTE_PAY_SHARE,
  PEAK_X_SHARE,
  PEAK_Y_SHARE,
  PERFECT_WAVE_BONUS_SHARE,
  SECOND_DUD_FROM_PLACE,
  WAVE_BASE_NOTES,
  WAVE_LEAD_IN_MS,
  WAVE_MAX_NOTES,
  WAVE_MIN_SPACING_MS,
  WAVE_PLACES_PER_NOTE,
  WHIZZ_S,
  WHIZZ_WOBBLE_PX,
  type FlyerKind,
} from './flyer.data';

const MS = 1000;

/** One thrown musician's flight: where it starts, its speed, gravity and a gentle wobble, and when (ms from the wave's start) it is thrown. */
export interface Launch {
  readonly kind: FlyerKind;
  readonly t0: number;
  readonly x0: number;
  readonly y0: number;
  readonly vx: number;
  readonly vy: number;
  readonly g: number;
  readonly wobble: number;
  /** The flight ends this long after launch, ms. */
  readonly lifeMs: number;
  /** The peak (lobs): the moment, ms after launch. */
  readonly peakMs: number;
  /** The first-minute script's: hit radius as a share of the usual (1 when absent). */
  readonly hitScale?: number;
  /** True for a pop-up of the first-minute script (it pays as a pop-up, not as a wave's note or a single). */
  readonly popup?: boolean;
  /** A fixed pay in coins for a hit (the stall rescue); absent means the usual share. */
  readonly payCoins?: number;
}

/** The area a wall may use. */
export interface WallBox {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** Where a launch is `tMs` after it was thrown. */
export function pointAt(l: Launch, tMs: number): { x: number; y: number } {
  const t = tMs / MS;
  const wave = l.wobble * Math.sin(t * 5);
  return { x: l.x0 + l.vx * t, y: l.y0 + l.vy * t + 0.5 * l.g * t * t + wave };
}

/** True while `tMs` is within `halfMs` of a lob's peak (the hang: the sweet spot). */
export function atPeak(l: Launch, tMs: number, halfMs: number): boolean {
  return l.kind === 'lob' && Math.abs(tMs - l.peakMs) <= halfMs;
}

/** A pseudo-random number in [0, 1) from a seed that always gives the same (for tests and for a wave that is the same however often asked). */
export function seeded(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** How many musicians a wave at `placeIndex` throws. */
export function waveNotes(placeIndex: number): number {
  return Math.min(WAVE_MAX_NOTES, WAVE_BASE_NOTES + Math.floor(placeIndex / WAVE_PLACES_PER_NOTE));
}

/** How many sour duds ride in the wave. */
export function waveDuds(placeIndex: number): number {
  if (placeIndex >= SECOND_DUD_FROM_PLACE) return 2;
  return placeIndex >= DUD_FROM_PLACE ? 1 : 0;
}

/** A lob whose peak is at (`px`, `py`) `upS` seconds after its throw, drifting `drift` px a second. */
export function lobTo(
  t0: number,
  px: number,
  py: number,
  upS: number,
  drift: number,
  kind: FlyerKind,
): Launch {
  const g = LOB_GRAVITY;
  const vy = -g * upS;
  return {
    kind,
    t0,
    x0: px - drift * upS,
    y0: py + 0.5 * g * upS * upS,
    vx: drift,
    vy,
    g,
    wobble: 0,
    lifeMs: upS * 2 * MS + MS / 2,
    peakMs: upS * MS,
  };
}

/**
 * A wave: `waveNotes` musicians (and the duds) thrown so their peaks land one after another on the
 * beat, across the wall left to right and back. `beatMs` is the band's beat; the launches are in
 * throw order, each with `t0` ms from the wave's start (the lead-in comes first).
 */
export function buildWave(
  placeIndex: number,
  area: WallBox,
  beatMs: number,
  rand: () => number,
  opening?: { readonly notes: number; readonly spacingMs: number; readonly hitScale: number },
): readonly Launch[] {
  const notes = opening?.notes ?? waveNotes(placeIndex);
  const duds = opening ? 0 : waveDuds(placeIndex);
  const total = notes + duds;
  const beats = Math.max(1, Math.ceil((opening?.spacingMs ?? WAVE_MIN_SPACING_MS) / beatMs));
  const spacing = beats * beatMs;
  const upS = placeIndex === 0 ? GARDEN_LOB_UP_S : LOB_UP_S;
  // The dud's places in the order: never first (so the wave starts clean) nor last.
  const dudAt = new Set<number>();
  for (let d = 0; d < duds; d++)
    dudAt.add(1 + Math.floor(((d + 0.5) * (total - 2)) / Math.max(1, duds)));
  const out: Launch[] = [];
  for (let i = 0; i < total; i++) {
    const k = total === 1 ? 0.5 : i / (total - 1);
    // Left to right, then the next wave's back again: the peaks sweep the wall.
    const across =
      PEAK_X_SHARE.min + (PEAK_X_SHARE.max - PEAK_X_SHARE.min) * (i % 2 === 0 ? k : 1 - k * 0.6);
    const px = area.x + area.width * across;
    const high = i % 2 === 0 ? PEAK_Y_SHARE.min : PEAK_Y_SHARE.max;
    const py = area.y + area.height * (high + (rand() - 0.5) * 0.1);
    const drift = (rand() - 0.5) * 2 * LOB_DRIFT_PX_S;
    const apex = WAVE_LEAD_IN_MS + i * spacing;
    const kind: FlyerKind = dudAt.has(i) ? 'dud' : 'lob';
    const launch = lobTo(apex - upS * MS, px, py, upS, drift, kind);
    out.push(opening ? { ...launch, hitScale: opening.hitScale } : launch);
  }
  return out;
}

/** A whizzer: a streak across the wall from one side, in 1.2 to 1.8 seconds. */
export function buildWhizzer(area: WallBox, rand: () => number, slowS?: number): Launch {
  const seconds = slowS ?? WHIZZ_S.min + rand() * (WHIZZ_S.max - WHIZZ_S.min);
  const fromLeft = rand() < 0.5;
  const margin = 70;
  const span = area.width + margin * 2;
  const y = area.y + area.height * (0.15 + rand() * 0.6);
  return {
    kind: 'whizzer',
    t0: 0,
    x0: fromLeft ? area.x - margin : area.x + area.width + margin,
    y0: y,
    vx: ((fromLeft ? 1 : -1) * span) / seconds,
    vy: (rand() - 0.5) * 40,
    g: 0,
    wobble: WHIZZ_WOBBLE_PX,
    lifeMs: seconds * MS,
    peakMs: 0,
  };
}

/** A faller: dropped from above the wall, hit on the way down. */
export function buildFaller(area: WallBox, rand: () => number, gravityShare = 1): Launch {
  const g = FALLER_GRAVITY * gravityShare;
  const fall = area.height + 120;
  return {
    kind: 'faller',
    t0: 0,
    x0: area.x + area.width * (PEAK_X_SHARE.min + rand() * (PEAK_X_SHARE.max - PEAK_X_SHARE.min)),
    y0: area.y - 60,
    vx: (rand() - 0.5) * 50,
    vy: 0,
    g,
    wobble: 0,
    lifeMs: Math.sqrt((2 * fall) / g) * MS,
    peakMs: 0,
  };
}

/** The combo after one more musician hit at `nowMs` (a lapse starts again at 1). */
export function comboStep(
  combo: { count: number; lastAt: number },
  nowMs: number,
): { count: number; lastAt: number } {
  const alive = nowMs - combo.lastAt <= COMBO_WINDOW_MS;
  return { count: alive ? combo.count + 1 : 1, lastAt: nowMs };
}

/** What the dud does to a combo: half of it goes (rounded down), and the window restarts. */
export function comboAfterDud(
  combo: { count: number; lastAt: number },
  nowMs: number,
): { count: number; lastAt: number } {
  return { count: Math.floor(combo.count / 2), lastAt: nowMs };
}

/** Coins one musician hit pays at combo `count`, given the place's third-star figure. */
export function notePay(count: number, third: number): number {
  return Math.round(third * NOTE_PAY_SHARE * Math.min(count, COMBO_CAP));
}

/** What the dud costs. */
export function dudCost(third: number): number {
  return Math.round(third * DUD_COST_SHARE);
}

/** How a wave ended. */
export type WaveResult = 'perfect' | 'cleared' | 'nice' | 'miss';

/** The result and the end bonus (coins) of a wave that threw `notes` musicians, of which `hit` were hit, with `dudHits` duds hit. */
export function waveOutcome(
  notes: number,
  hit: number,
  dudHits: number,
  third: number,
): { readonly result: WaveResult; readonly bonus: number } {
  const clean = dudHits === 0;
  if (hit === notes && clean) {
    return {
      result: 'perfect',
      bonus: Math.round(
        third * (CLEARED_BONUS_SHARE + CLEAN_BONUS_SHARE + PERFECT_WAVE_BONUS_SHARE),
      ),
    };
  }
  if (hit === notes) return { result: 'cleared', bonus: Math.round(third * CLEARED_BONUS_SHARE) };
  if (hit * 2 >= notes)
    return { result: 'nice', bonus: clean ? Math.round(third * CLEAN_BONUS_SHARE) : 0 };
  return { result: 'miss', bonus: 0 };
}

/** The most coins a wave can pay in all, as shares of the third-star figure (every note hit, the combo at its cap). */
export function waveMaxShare(placeIndex: number): number {
  const n = waveNotes(placeIndex);
  let sum = 0;
  for (let i = 1; i <= n; i++) sum += NOTE_PAY_SHARE * Math.min(i, COMBO_CAP);
  return sum + CLEARED_BONUS_SHARE + CLEAN_BONUS_SHARE + PERFECT_WAVE_BONUS_SHARE;
}
