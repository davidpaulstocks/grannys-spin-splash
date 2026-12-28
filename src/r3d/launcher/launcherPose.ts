/**
 * Where the 3D launcher, its band and its pouch stand (pure, unit-tested), from the values the painted
 * rig already works out: its pivot, its muzzle, its turn, how far the pull is drawn and the lunge of a
 * release. The launcher's own space has its grip at 0, its muzzle (between the fork tips) at y = 1, and
 * +z toward the eye. It is sized and placed so its muzzle shows on exactly the painted rig's muzzle:
 * aim, preview and shot are untouched.
 */

import { bandThin, damped, FEEL, tension } from '../../scenes/carnival/rig/slingFeelRules';
import { spanAt, toLogic, toSpace, type P2, type P3 } from '../project';
import { BAND, DEPTHS, LEAN } from '../r3d.data';
import { add, curve, mix, mul, size, sub, turn } from './vec';

/** Where the fork's arms end, in the launcher's own space. */
export const TIP: P3 = { x: 0.31, y: 1.03, z: 0 };
/** How far a full pull draws the arms in, and back toward the eye. */
export const FLEX = { in: 0.24, back: 0.07 } as const;

/** The painted rig this frame, in logical px. */
export interface RigSnap {
  readonly pivot: P2;
  readonly muzzle: P2;
  /** Its turn, radians, clockwise on screen. */
  readonly turn: number;
  /** The aim's side, -1 left to 1 right. */
  readonly side: number;
  /** The pull as drawn, 0 to 1. */
  readonly pull: number;
  /** Extra height while a release lunges (negative as it settles back). */
  readonly stretch: number;
  /** Where the painted pouch hangs during a pull (null: none). */
  readonly pouch: P2 | null;
  readonly nowMs: number;
  /** How round the balloon in the pouch is, in space (0: none yet). */
  readonly held?: number;
}

/** A release under way: how long ago, and where the pouch was let go, in the launcher's own space. */
export interface Loosed {
  readonly ms: number;
  /** Null: a release with no pull, whose pouch flings from a little behind its rest. */
  readonly from: P3 | null;
}

export interface LauncherPose {
  readonly at: P3;
  readonly scale: number;
  readonly rx: number;
  readonly ry: number;
  readonly rz: number;
  readonly flex: number;
  readonly bend: number;
  /** In space: the two fork tips and the middle of the pouch. */
  readonly tips: readonly [P3, P3];
  readonly pouch: P3;
  /** The same pouch in the launcher's own space. */
  readonly pouchOwn: P3;
  /** The way the pouch opens (toward the fork's middle, one unit long), its size, and where the balloon sits in it. */
  readonly opens: P3;
  readonly cup: number;
  readonly balloon: P3;
}

/** A point of the launcher's own space, in space. */
export function toWorld(p: Pick<LauncherPose, 'at' | 'scale' | 'rx' | 'ry' | 'rz'>, own: P3): P3 {
  return add(p.at, mul(turn(own, p.rx, p.ry, p.rz), p.scale));
}

/** A point in space, in the launcher's own (the turns undone in reverse). */
export function toOwn(p: Pick<LauncherPose, 'at' | 'scale' | 'rx' | 'ry' | 'rz'>, at: P3): P3 {
  const v = mul(sub(at, p.at), 1 / p.scale);
  return turn(turn(turn(v, 0, 0, -p.rz), 0, -p.ry, 0), -p.rx, 0, 0);
}

/** A fork tip (`side` -1 or 1) with the arms drawn in by `flex` and back by `bend`. */
export function forkTip(side: number, flex: number, bend: number, tip: P3 = TIP): P3 {
  return { x: tip.x * side * (1 - flex), y: tip.y, z: tip.z + bend };
}

/** Where the slack pouch hangs: as far behind the ties as the sling's own (a crossbow's limbs sit well below its nose). */
export function restOf(tip: P3): P3 {
  return { ...BAND.rest, y: BAND.rest.y + tip.y - TIP.y, z: BAND.rest.z + tip.z };
}

/** The whole pose for an eye `d` from the play plane; `tip` is where this body's right arm ties the band. */
export function poseLauncher(
  s: RigSnap,
  loosed: Loosed | null,
  d: number,
  tip: P3 = TIP,
): LauncherPose {
  const z = DEPTHS.launcher * d;
  const strain = tension(s.pull);
  const breath = Math.sin((s.nowMs / LEAN.breathMs) * Math.PI * 2) * LEAN.breath * (1 - s.pull);
  const rx = LEAN.rest + LEAN.pull * s.pull - LEAN.release * s.stretch + breath;
  const ry = LEAN.yaw * s.side;
  const rz = -s.turn;
  // Sized so it spans pivot to muzzle on screen, then slid (at its own depth) to put the muzzle on its pixel.
  const want = Math.max(1, Math.hypot(s.muzzle.x - s.pivot.x, s.muzzle.y - s.pivot.y));
  const top = turn({ x: 0, y: 1, z: 0 }, rx, ry, rz);
  const at = toSpace(s.pivot, z, d);
  let scale = want / spanAt(z, d);
  for (let i = 0; i < 4; i++) {
    const m = toLogic(add(at, mul(top, scale)), d);
    scale *= want / Math.max(1, Math.hypot(m.x - s.pivot.x, m.y - s.pivot.y));
  }
  const m = add(at, mul(top, scale));
  const goal = toSpace(s.muzzle, m.z, d);
  const base = { at: add(at, sub(goal, m)), scale, rx, ry, rz };
  // Let go, the arms spring past straight and shiver out with the band.
  const spring = loosed ? damped(loosed.ms, FEEL.snapPeriodMs, FEEL.snapTauMs) * 0.5 : 0;
  const drawn = Math.max(s.pull * (0.55 + 0.45 * strain), 0) + spring;
  const flex = FLEX.in * drawn;
  const bend = FLEX.back * drawn;
  const pouch = pouchAt(s, loosed, base, d, restOf(tip));
  const tips: [P3, P3] = [
    toWorld(base, forkTip(-1, flex, bend, tip)),
    toWorld(base, forkTip(1, flex, bend, tip)),
  ];
  const to = sub(mix(tips[0], tips[1], 0.5), pouch);
  const way = { ...to, z: to.z * BAND.openAway };
  const opens = size(way) > 1 ? mul(way, 1 / size(way)) : { x: 0, y: 1, z: 0 };
  const held = s.held ?? 0;
  return {
    ...base,
    flex,
    bend,
    tips,
    opens,
    cup: Math.max(BAND.cupRadius * scale, held * BAND.cupFit),
    balloon: add(pouch, mul(opens, held * BAND.balloonOut)),
    pouch,
    pouchOwn: toOwn(base, pouch),
  };
}

function pouchAt(
  s: RigSnap,
  loosed: Loosed | null,
  base: Pick<LauncherPose, 'at' | 'scale' | 'rx' | 'ry' | 'rz'>,
  d: number,
  rest: P3,
): P3 {
  if (s.pouch) {
    // It comes toward the eye as it is drawn, and shows on the painted pouch's pixel.
    const z = (DEPTHS.launcher + DEPTHS.pouchPull * s.pull) * d;
    const pulled = toSpace(s.pouch, z, d);
    const k = Math.min(1, s.pull / BAND.pickUp);
    return mix(toWorld(base, rest), pulled, k);
  }
  if (!loosed || loosed.ms >= FEEL.snapMs) return toWorld(base, rest);
  const k = damped(loosed.ms, FEEL.snapPeriodMs, FEEL.snapTauMs);
  const from = loosed.from ?? { ...rest, y: rest.y - BAND.tapBack, z: rest.z + BAND.tapBack };
  return toWorld(base, mix(rest, from, k));
}

/** One side's band from its tip to the pouch: the joints of its pieces and how thick it is (own units, `scale` px a unit). */
export function bandLine(
  tip: P3,
  end: P3,
  scale: number,
  slack: number,
): { points: P3[]; radius: number } {
  const rest = size(sub(BAND.rest, TIP)) * scale;
  const len = size(sub(end, tip));
  const mid = mix(tip, end, 0.5);
  // A slack band sags; a stretched one is straight.
  const sag = BAND.sag * scale * slack * Math.min(1, rest / Math.max(1, len));
  const m = { x: mid.x, y: mid.y - sag * 2, z: mid.z };
  const points = Array.from({ length: BAND.segments + 1 }, (_, i) =>
    curve(tip, m, end, i / BAND.segments),
  );
  return { points, radius: BAND.radius * scale * bandThin(rest, len) };
}
