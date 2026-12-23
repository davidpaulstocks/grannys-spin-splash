/**
 * The picture shown when a villain has got away (pure, unit-tested): where its parts stand in the
 * view, and when it is over. One picture, no words: he laughs over the cage as it stands, and the
 * retry arrow presses itself.
 */

export const LOST = {
  /** The retry presses itself after this long, ms; a press is not taken before `minMs` (the picture must be seen). */
  holdMs: 3600,
  minMs: 450,
  veilAlpha: 0.62,
  /** A padlock already broken: a pale ghost of itself. */
  brokenAlpha: 0.3,
  brokenTint: 0xf5f2e8,
  /** The villain's laugh: bob in px and cycles a second. */
  laughPx: 8,
  laughHz: 3.2,
  buttonW: 250,
  barW: 220,
  /** Heights as shares of the view's shorter side: the villain, the cage, a padlock. */
  villainShare: 0.4,
  cageShare: 0.26,
  lockShare: 0.085,
  /** The gap between padlocks as a share of a padlock's height. */
  lockGap: 0.55,
} as const;

export interface LostState {
  ms: number;
  pressed: boolean;
}

/** Moves the beat on; true once it is over (the countdown ran out, or the arrow was pressed after the picture had been seen). */
export function lostStep(s: LostState, dtMs: number): boolean {
  s.ms += Math.max(0, dtMs);
  if (s.ms < LOST.minMs) {
    s.pressed = false;
    return false;
  }
  return s.pressed || s.ms >= LOST.holdMs;
}

export interface Pt {
  readonly x: number;
  readonly y: number;
}

export interface LostLayout {
  readonly villain: Pt & { readonly h: number };
  readonly cage: Pt & { readonly h: number };
  readonly locks: readonly Pt[];
  readonly lockH: number;
  readonly button: Pt;
  readonly bar: Pt;
}

/**
 * Where the parts stand for a view `w` by `h` centred on (cx, cy). Upright: the villain over the
 * cage, the padlocks in a row under it, the arrow at the bottom. Sideways: the villain on the left,
 * the cage and its padlocks on the right, the arrow under the middle.
 */
export function lostLayout(v: { w: number; h: number }, cx: number, cy: number): LostLayout {
  const side = Math.min(v.w, v.h);
  const lockH = side * LOST.lockShare;
  const step = lockH * (1 + LOST.lockGap);
  const row = (x: number, y: number): Pt[] => [-1, 0, 1].map((i) => ({ x: x + i * step, y }));
  if (v.h >= v.w) {
    const vh = side * LOST.villainShare;
    const ch = side * LOST.cageShare;
    const top = cy - v.h * 0.33;
    const cageY = top + vh + ch * 0.62;
    const lockY = cageY + ch * 0.5 + lockH * 0.9;
    const buttonY = Math.min(cy + v.h * 0.36, lockY + lockH + 90);
    return {
      villain: { x: cx, y: top + vh / 2, h: vh },
      cage: { x: cx, y: cageY, h: ch },
      locks: row(cx, lockY),
      lockH,
      button: { x: cx, y: buttonY },
      bar: { x: cx, y: buttonY + 110 },
    };
  }
  const vh = side * (LOST.villainShare + 0.08);
  const ch = side * LOST.cageShare;
  const midY = cy - v.h * 0.14;
  const cageX = cx + v.w * 0.14;
  return {
    villain: { x: cx - v.w * 0.14, y: midY, h: vh },
    cage: { x: cageX, y: midY - lockH * 0.5, h: ch },
    locks: row(cageX, midY + ch * 0.5 + lockH * 0.45),
    lockH,
    button: { x: cx, y: cy + v.h * 0.26 },
    bar: { x: cx, y: cy + v.h * 0.26 + 110 },
  };
}
