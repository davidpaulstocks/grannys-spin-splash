/**
 * The seeker (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 3.5) as pure rules: its darts each
 * take a creature of their own (the one aimed at first, then the others nearest the aimed spot), spare
 * darts go to the aimed spot, and a dart turns hard onto its creature as it flies. The preview's
 * brackets are these creatures. Unit-tested in `tests/unit/paySeekerGeyser.test.ts`.
 */

import type { AimEntry } from '../../controls/aimRules';
import { lockTargetOf, type LockTarget } from '../../controls/lock/lockRules';
import type { Pt } from '../launcherRules';
import { SEEKER } from './payload2.data';

/** Where one dart is aimed, and the creature it takes (null: none, it goes to the aimed spot). */
export interface DartAim {
  readonly x: number;
  readonly y: number;
  readonly id: number | null;
}

/**
 * The aims of `n` darts thrown at `at`: the aimed creature (`lock`) first, then the creatures nearest
 * the aimed spot (never a fixture), one each; darts beyond the creatures there are go to the spot.
 */
export function seekerAims(
  at: Pt,
  lock: AimEntry | null,
  entries: readonly AimEntry[],
  n: number,
): DartAim[] {
  const count = Math.max(1, Math.min(SEEKER.maxCount, Math.round(n)));
  const first = lock && !lock.t.fixed ? [lock] : [];
  const others = entries
    .filter((e) => !e.t.fixed && e.id !== lock?.id)
    .sort(
      (a, b) => Math.hypot(a.t.x - at.x, a.t.y - at.y) - Math.hypot(b.t.x - at.x, b.t.y - at.y),
    );
  const aims: DartAim[] = [...first, ...others]
    .slice(0, count)
    .map((e) => ({ x: e.t.x, y: e.t.y, id: e.id }));
  while (aims.length < count) aims.push({ x: at.x, y: at.y, id: null });
  return aims;
}

/** The brackets of a seeker's preview: one on every creature a dart will take, in the darts' order. */
export function seekerLocks(aims: readonly DartAim[], entries: readonly AimEntry[]): LockTarget[] {
  const out: LockTarget[] = [];
  for (const a of aims) {
    const e = a.id === null ? undefined : entries.find((q) => q.id === a.id);
    if (e) out.push(lockTargetOf(e));
  }
  return out;
}

/** The heading a dart at (x, y) flying `angle` turns to toward (tx, ty): at most `turn` rad/s for `dt` s. */
export function seekAngle(
  b: { readonly x: number; readonly y: number; readonly angle: number },
  tx: number,
  ty: number,
  dt: number,
  turn: number = SEEKER.turnRadS,
): number {
  const want = Math.atan2(ty - b.y, tx - b.x);
  let diff = want - b.angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  const most = turn * Math.max(0, dt);
  return b.angle + Math.max(-most, Math.min(most, diff));
}

/** What a dart needs to pick a new creature: where it is and heads, its way left and what it has hit. */
export interface Hunter {
  readonly x: number;
  readonly y: number;
  readonly angle: number;
  readonly left: number;
  readonly hits: ReadonlySet<number>;
}

/**
 * The creature a dart takes when its own is gone: the nearest creature it has not hit, within
 * `SEEKER.retargetAheadRad` of its heading and within its way left (null: none, it flies on plain).
 */
export function nextPrey<T extends { x: number; y: number; id: number; kind: string }>(
  b: Hunter,
  things: readonly T[],
): T | null {
  let best: T | null = null;
  let bestD = Infinity;
  for (const t of things) {
    if (t.kind !== 'target' || b.hits.has(t.id)) continue;
    const d = Math.hypot(t.x - b.x, t.y - b.y);
    if (d > b.left || d >= bestD) continue;
    let turn = Math.atan2(t.y - b.y, t.x - b.x) - b.angle;
    while (turn > Math.PI) turn -= Math.PI * 2;
    while (turn < -Math.PI) turn += Math.PI * 2;
    if (Math.abs(turn) > SEEKER.retargetAheadRad) continue;
    best = t;
    bestD = d;
  }
  return best;
}

let handed: number | null | undefined;

/** Runs `fire` (one dart leaving) with its creature `id` handed to the bolt it sets up (`takeDart`). */
export function handDart(id: number | null, fire: () => void): void {
  handed = id;
  try {
    fire();
  } finally {
    handed = undefined;
  }
}

/** The creature handed to the dart being set up now (undefined: no dart was handed, a plain shot). */
export function takeDart(): number | null | undefined {
  const id = handed;
  handed = undefined;
  return id;
}
