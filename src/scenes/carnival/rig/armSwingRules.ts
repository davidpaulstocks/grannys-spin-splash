/**
 * A two-part rig's arm as rules (pure, unit-tested in `tests/unit/armSwing.test.ts`; the strategy's
 * E10). The machine is a body picture and two pictures of its arm: as painted at rest (far, up and
 * away) and as painted drawn (near, pulled down toward the viewer), each with its box on the common
 * canvas, a pivot, and the arm's tip in frames a, b and c. The swing is shown one of two ways (the
 * kit's `mode`). Turn: as the pull grows the far picture turns about the pivot toward the near one's
 * angle while the near one turns in from the far one's, crossing over in the middle. Tilt (the far
 * and near arms lie on about one line through the pivot: the arm comes toward the viewer): the far
 * picture shrinks along its own axis toward the pivot, the near one takes over at that squashed
 * length and grows back out on the other side. Either way each picture is exact at its own end, and
 * on release the arm whips back past rest by frame c's overshoot and settles. Angles are in radians,
 * clockwise on screen.
 */

import { ARM } from '../launchers/art/newArtLook.data';
import type { Seat } from './frameRules';

export type Box = readonly [number, number, number, number];

/**
 * What the arm needs: its pivot, the two arm pictures' boxes, the tips in frames a, b, c, the way it
 * turns, the canvas's width over its height, and where the shot sits in frames a and b.
 */
export interface ArmParts {
  readonly pivot: Seat;
  readonly armFar: Box;
  readonly armNear: Box;
  readonly tips: readonly [Seat, Seat, Seat];
  readonly swing: 1 | -1;
  readonly aspect: number;
  readonly seatFar: Seat;
  readonly seatNear: Seat;
  /** How the swing is shown: turned about the pivot, or tilted toward the viewer (foreshortened). */
  readonly mode: 'turn' | 'tilt';
}

/**
 * One arm picture's pose about the pivot: its turn from as painted, its scale and its alpha; tilted,
 * also its length along its own axis and its width across it (1: as painted).
 */
export interface ArmPicturePose {
  readonly turn: number;
  readonly scale: number;
  readonly alpha: number;
  readonly len?: number;
  readonly wide?: number;
}

const TAU = Math.PI * 2;
const clamp01 = (v: number): number => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
/** An angle brought into -pi to pi. */
const wrap = (a: number): number => ((((a + Math.PI) % TAU) + TAU) % TAU) - Math.PI;

/** The angle and reach from the pivot to point `p` (shares of a canvas `aspect` wide per unit of height). */
export function polar(pivot: Seat, p: Seat, aspect: number): { angle: number; reach: number } {
  const dx = (p[0] - pivot[0]) * aspect;
  const dy = p[1] - pivot[1];
  return { angle: Math.atan2(dy, dx), reach: Math.hypot(dx, dy) };
}

/** How far the arm turns from rest to drawn, signed by its `swing` (the far tip's angle to the near tip's). */
export function swingTurn(a: ArmParts): number {
  const far = polar(a.pivot, a.tips[0], a.aspect).angle;
  const near = polar(a.pivot, a.tips[1], a.aspect).angle;
  const cw = (((near - far) % TAU) + TAU) % TAU;
  return a.swing > 0 ? cw : cw - TAU;
}

/** How far past rest the arm whips on release, as a share of the swing: frame c's tip, kept between `ARM.overMin` and `ARM.overMax`. */
export function overshootShare(a: ArmParts): number {
  const turn = swingTurn(a);
  if (Math.abs(turn) < 1e-6) return ARM.overMin;
  const far = polar(a.pivot, a.tips[0], a.aspect).angle;
  const c = polar(a.pivot, a.tips[2], a.aspect).angle;
  // Past rest is the way the arm comes back: against the pull.
  const past = (-Math.sign(turn) * wrap(c - far)) / Math.abs(turn);
  return Math.max(ARM.overMin, Math.min(ARM.overMax, past));
}

/** The crossing's weight at swing `s`: 0 shows the far picture, 1 the near one. */
export function crossWeight(s: number): number {
  const k = clamp01((s - ARM.crossFrom) / (ARM.crossTo - ARM.crossFrom));
  return k * k * (3 - 2 * k);
}

/**
 * Both arm pictures at swing `s` (0 rest, 1 drawn, below 0 past rest after a release): the far one
 * turns `s` of the way and grows toward the near one's reach, the near one turns in from the far one's
 * angle; one is always whole as they cross (the upper comes fully in before the lower goes).
 */
export function armPose(a: ArmParts, s: number): { far: ArmPicturePose; near: ArmPicturePose } {
  if (a.mode === 'tilt') return tiltPose(a, s);
  const turn = swingTurn(a);
  const rf = polar(a.pivot, a.tips[0], a.aspect).reach;
  const rn = polar(a.pivot, a.tips[1], a.aspect).reach;
  const ratio = rf > 0 ? rn / rf : 1;
  const grow = 1 + (ratio - 1) * clamp01(s);
  const w = crossWeight(s);
  return {
    far: { turn: turn * s, scale: grow, alpha: clamp01(2 * (1 - w)) },
    near: { turn: turn * (s - 1), scale: ratio > 0 ? grow / ratio : 1, alpha: clamp01(2 * w) },
  };
}

/** Point `p` (shares) carried by a turn and a scale about the pivot. */
function carry(a: ArmParts, p: Seat, turn: number, scale: number): Seat {
  const dx = (p[0] - a.pivot[0]) * a.aspect * scale;
  const dy = (p[1] - a.pivot[1]) * scale;
  const c = Math.cos(turn);
  const s = Math.sin(turn);
  return [a.pivot[0] + (dx * c - dy * s) / a.aspect, a.pivot[1] + dx * s + dy * c];
}

/**
 * Where the shot is at swing `s`: the far picture's seat (frame a's) carried by the far arm and the
 * near picture's (frame b's) by the near arm, weighted as the pictures cross.
 */
export function armSeat(a: ArmParts, s: number): Seat {
  const pose = armPose(a, s);
  const tilt = a.mode === 'tilt';
  const f = tilt
    ? carryAlong(a, a.seatFar, armAxis(a, 0), pose.far)
    : carry(a, a.seatFar, pose.far.turn, pose.far.scale);
  const n = tilt
    ? carryAlong(a, a.seatNear, armAxis(a, 1), pose.near)
    : carry(a, a.seatNear, pose.near.turn, pose.near.scale);
  const w = crossWeight(s);
  return [f[0] + (n[0] - f[0]) * w, f[1] + (n[1] - f[1]) * w];
}

/** The axis of arm picture `i` (0 far, 1 near): the angle from the pivot to its tip. */
export function armAxis(a: ArmParts, i: 0 | 1): number {
  return polar(a.pivot, a.tips[i], a.aspect).angle;
}

/** How far a tilted arm's two axes miss one straight line through the pivot (the small turn it makes). */
export function tiltResidual(a: ArmParts): number {
  return wrap(armAxis(a, 1) - armAxis(a, 0) - Math.PI);
}

/** An ease-out-back: 0 to 1, overshooting by about `c` / 20 on the way (0: a plain cubic ease-out). */
const backOut = (t: number, c: number): number => 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;

/**
 * A tilted arm at swing `s` (`ARM.tilt`): the far picture shrinks along its axis to `minLen` by the
 * middle (a cosine: slow at first, as the projection of an arm swinging toward the eye), widening a
 * little; the near one takes over at the same length and grows back out, swelling past as painted on
 * the way; past rest the far one is longer. A residual turn lines the two axes up at the crossing.
 */
function tiltPose(a: ArmParts, s: number): { far: ArmPicturePose; near: ArmPicturePose } {
  const k = ARM.tilt;
  const span = 1 - k.minLen;
  const wideAt = (len: number): number => 1 + k.widen * (1 - clamp01((len - k.minLen) / span));
  const farLen = s < 0 ? 1 - k.overLen * s : k.minLen + span * Math.cos(Math.PI * Math.min(s, 0.5));
  const nearLen = k.minLen + span * backOut(clamp01((s - 0.5) / 0.5), k.nearBack);
  const res = tiltResidual(a);
  const w = crossWeight(s);
  return {
    far: {
      turn: res * s,
      scale: 1,
      len: farLen,
      wide: wideAt(farLen),
      alpha: clamp01(2 * (1 - w)),
    },
    near: {
      turn: res * (s - 1),
      scale: 1,
      len: nearLen,
      wide: wideAt(nearLen),
      alpha: clamp01(2 * w),
    },
  };
}

/** Point `p` (shares) carried by a tilted pose about the pivot: scaled along and across `axis`, then turned. */
function carryAlong(a: ArmParts, p: Seat, axis: number, pose: ArmPicturePose): Seat {
  const dx = (p[0] - a.pivot[0]) * a.aspect;
  const dy = p[1] - a.pivot[1];
  const ca = Math.cos(axis);
  const sa = Math.sin(axis);
  const u = (dx * ca + dy * sa) * (pose.len ?? 1);
  const v = (dy * ca - dx * sa) * (pose.wide ?? 1);
  return carry(
    a,
    [a.pivot[0] + (u * ca - v * sa) / a.aspect, a.pivot[1] + u * sa + v * ca],
    pose.turn,
    1,
  );
}

/**
 * The swing `ms` after a release from swing `from`: it whips back past rest to `-over` in `ARM.whipMs`
 * (accelerating, as a flung arm does), then settles in a damped wobble; `wobble` false (a slow phone)
 * goes straight back to rest with no overshoot. Null once settled.
 */
export function releaseSwing(
  ms: number,
  from: number,
  over: number,
  wobble: boolean,
): number | null {
  if (!(ms >= 0)) return null;
  const end = wobble ? -over : 0;
  if (ms < ARM.whipMs) {
    const k = ms / ARM.whipMs;
    return from + (end - from) * k * k;
  }
  const t = ms - ARM.whipMs;
  if (!wobble || t >= ARM.settleMs) return null;
  const decay = Math.exp((-3 * t) / ARM.settleMs);
  return end * decay * Math.cos(TAU * ARM.wobbleHz * (t / 1000));
}

/**
 * How long after a release from swing `from` the arm is back at its rest pose on its way over (ms):
 * where its whip crosses 0 (`releaseSwing`); 0 for a throw with no pull (the arm is already there).
 */
export function armRestMs(a: ArmParts, from: number, wobble: boolean): number {
  const f = clamp01(from);
  if (f <= 0) return 0;
  const end = wobble ? -overshootShare(a) : 0;
  return ARM.whipMs * Math.sqrt(f / (f - end));
}

/**
 * A tilted arm's swing for a pull under way (`ARM.tilt`): it follows the pull on the side it is on
 * (`near`, past the crossing) but never closer than `gap` to the crossing, and changes side only once
 * the pull is `hold` beyond the middle (back again below it), so it is never held end-on.
 */
export function tiltTarget(pull: number, near: boolean): { s: number; near: boolean } {
  const { gap, hold } = ARM.tilt;
  const p = clamp01(pull);
  const side = near ? p > 0.5 - hold : p >= 0.5 + hold;
  const s = side
    ? 0.5 + gap + (0.5 - gap) * clamp01((p - 0.5) / 0.5)
    : (0.5 - gap) * Math.min(1, p / 0.5);
  return { s, near: side };
}

/** The swing `ms` into a crossing from `from` to `to` (an ease in and out over `ARM.tilt.crossMs`), then `to`. */
export function crossingSwing(from: number, to: number, ms: number): number {
  if (!(ms < ARM.tilt.crossMs)) return to;
  const k = Math.max(0, ms) / ARM.tilt.crossMs;
  return from + (to - from) * k * k * (3 - 2 * k);
}

/** What the rig tells the arm each frame: the pull as drawn, ms since the last shot, the pull that shot let go of (0: a throw with no pull). */
export interface ArmMotion {
  readonly pull: number;
  readonly since: number;
  readonly letGo: number;
}

/** The arm's swing this frame: the pull while one is under way, else the release's whip and settle, else rest. */
export function swingAt(a: ArmParts, m: ArmMotion, wobble: boolean): number {
  if (m.pull > 0) return clamp01(m.pull);
  return releaseSwing(m.since, clamp01(m.letGo), overshootShare(a), wobble) ?? 0;
}
