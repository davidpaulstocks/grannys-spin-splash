/**
 * How a launcher's working parts move as it is charged and let go (pure, unit-tested). A model names a
 * part `mv_<kind>` or `mv_<kind>_<anything>` and hangs it on a point `pv_<the same>`; what each kind does
 * is in `moves.data.ts`. Only what is seen moves: aim, muzzle and shot never hear of it, save that a shot
 * waiting in a cup rides the part whose name ends in `_seat`, and a band follows limbs that end in `_tie`.
 */

import { Matrix4, Quaternion, Vector3 } from 'three';

import { damped, tension } from '../../scenes/carnival/rig/slingFeelRules';
import type { P3 } from '../project';
import { MOVE, MOVE_SWING, type MoveRow } from './moves.data';

export type MoveKind = keyof typeof MOVE;

export interface MovingPart {
  readonly kind: MoveKind;
  readonly pivot: P3;
  readonly seat: boolean;
  readonly tie: boolean;
}

/** What drives the parts this frame: the pull (0 to 1), the time since a release (null: none), the clock. */
export interface Drive {
  readonly pull: number;
  readonly loosedMs: number | null;
  readonly nowMs: number;
}

const PREFIX = 'mv_';

/** The part a model's node name stands for, or null for the still body. */
export function partCalled(name: string, pivot: (of: string) => P3): MovingPart | null {
  if (!name.startsWith(PREFIX)) return null;
  const rest = name.slice(PREFIX.length);
  const kind = rest.split('_')[0] ?? '';
  if (!Object.hasOwn(MOVE, kind)) throw new Error(`no such move: ${name}`);
  return {
    kind: kind as MoveKind,
    pivot: pivot(`pv_${rest}`),
    seat: rest.endsWith('_seat'),
    tie: rest.endsWith('_tie'),
  };
}

/** 0 at rest, 1 fully drawn; after a release it whips through rest, past it, and settles. */
export function driveOf(d: Drive): number {
  return d.loosedMs === null ? d.pull : damped(d.loosedMs, MOVE_SWING.periodMs, MOVE_SWING.tauMs);
}

const at = new Vector3();
const by = new Vector3();
const axis = new Vector3();
const q = new Quaternion();
const home = new Matrix4();

/** Where `part` stands now, as a matrix over the launcher's own space. */
export function moveMatrix(part: MovingPart, d: Drive, out: Matrix4): Matrix4 {
  const m: MoveRow = MOVE[part.kind];
  const { x, y, z } = part.pivot;
  const k = driveOf(d);
  const shiver =
    m.shiver * tension(d.pull) * Math.sin((d.nowMs / MOVE_SWING.shiverMs) * Math.PI * 2);
  const calm = 1 - Math.min(1, Math.abs(k));
  const idle = m.idle * calm * Math.sin((d.nowMs / m.idleMs) * Math.PI * 2);
  q.setFromAxisAngle(axis.set(...m.axis), m.turn * k + (m.spin * d.nowMs) / 1000 + idle + shiver);
  const tall = Math.max(0.2, 1 + m.grow * k + (m.grow ? shiver : 0));
  const wide = m.keep ? 1 / Math.sqrt(tall) : tall;
  at.set(x, y - m.down * k - m.ride * k * (1 - y), z + m.near * k);
  out.compose(at, q, by.set(wide, tall, wide));
  return out.multiply(home.makeTranslation(-x, -y, -z));
}

const point = new Vector3();

/** A point of the launcher carried along by the part that matches (itself when none does). */
export function carried(p: P3, m: Matrix4 | undefined): P3 {
  if (!m) return p;
  point.set(p.x, p.y, p.z).applyMatrix4(m);
  return { x: point.x, y: point.y, z: point.z };
}
