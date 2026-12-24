/**
 * The ladder floor (round 3, behind the `pay` arm; decided by the program lead on 2026-12-24 in
 * docs/CARNIVAL_LAUNCHERS.md, "The ladder floor") as pure rules. Walking the ladder in order, a
 * launcher must reach `FLOOR.share` of the median of the `FLOOR.window` launchers before it (after
 * their own floors), and never less than it pops with the arm off; one short of that is lifted by its
 * own lever, in this order: up to `FLOOR.moreMax` more of what it throws, then every radius it has up
 * to `FLOOR.splashMax` times (never past `FLOOR.radiusCapPx`), then its reload down to `FLOOR.reloadMin`
 * of its beat. The last launcher is held to the median of the `FLOOR.topCount` best before it and to
 * the very best when its levers reach. The lifts are one generated table (`ladderFloor.data.ts`), read
 * by `payGrowth.ts`; `tests/unit/ladderFloor.test.ts` derives it again from the catalogue and the
 * pops model and fails when it is stale. The model is handed in (`FloorModel`), so this file never
 * imports it.
 */

import type { LauncherSpec } from '../launcher.types';
import { CLUSTER, VOLLEY } from './payload.data';
import { GEYSER, SEEKER } from './payload2.data';
import { FLOOR, RAPID } from './payload3.data';
import { PINBALL } from './payload4.data';

/** One launcher's lift: more of what it throws, its radii times `splash`, its reload times `reload`. */
export interface FloorLift {
  readonly more: number;
  readonly splash: number;
  readonly reload: number;
}

/** The most of each kind of thing a launcher may be given by the floor. */
const MOST = { fan: 7, bombFan: 3, bombFanStep: 0.07, bounces: 5, macaronBomblets: 6 } as const;

/** Spec `s` with `k` more of what it throws (none for a payload that throws one thing): pure. */
export function withMore(s: LauncherSpec, k: number): LauncherSpec {
  if (k <= 0) return s;
  const count = (max: number): LauncherSpec => ({ ...s, count: Math.min(max, (s.count ?? 1) + k) });
  if (s.id === 'volley') return count(VOLLEY.maxCount);
  if (s.id === 'cluster') return count(CLUSTER.maxCount);
  if (s.id === 'seeker') return count(SEEKER.maxCount);
  if (s.id === 'geyser') return count(GEYSER.maxColumns);
  if (s.id === 'pinball') return count(PINBALL.maxBounces);
  if (s.id === 'macaron')
    return { ...s, bomblets: Math.min(MOST.macaronBomblets, (s.bomblets ?? 1) + k) };
  if (s.id === 'triple') return { ...s, fan: Math.min(MOST.fan, s.fan + 2 * k) };
  if (s.id === 'bouncer') return { ...s, bounces: Math.min(MOST.bounces, s.bounces + k) };
  if (s.id === 'rapid') return { ...s, burst: Math.min(RAPID.maxBurst, s.burst + k) };
  if (s.id === 'bomb')
    return { ...s, fan: Math.min(MOST.bombFan, s.fan + k), fanStep: MOST.bombFanStep };
  return s;
}

/** The radii the splash lever widens (each only when the launcher has it). */
const RADII = [
  'splash',
  'landSplash',
  'bomblet',
  'bowl',
  'aftershock',
  'puddleR',
  'catchPx',
  'areaPx',
] as const;

/** Whether spec `s` has any radius for the splash lever to widen. */
export function hasRadius(s: LauncherSpec): boolean {
  return RADII.some((f) => (s[f] ?? 0) > 0);
}

/** Spec `s` with every radius it has `g` times as wide, never past `FLOOR.radiusCapPx` (a radius already past it stays): pure. */
export function withSplash(s: LauncherSpec, g: number): LauncherSpec {
  if (g <= 1) return s;
  const out: Record<string, unknown> = { ...s };
  for (const f of RADII) {
    const v = s[f] ?? 0;
    if (v > 0) out[f] = Math.max(v, Math.min(FLOOR.radiusCapPx, Math.round(v * g)));
  }
  return out as unknown as LauncherSpec;
}

/** Spec `s` lifted by `lift` (what `payGrowth.ts` applies with the arm on): pure. */
export function liftSpec(s: LauncherSpec, lift: FloorLift): LauncherSpec {
  const lifted = withSplash(withMore(s, lift.more), lift.splash);
  return lift.reload < 1 ? { ...lifted, reloadMul: lift.reload } : lifted;
}

/** What the floor needs of the catalogue and the model. */
export interface FloorModel {
  /** The ladder's launcher ids, lowest first. */
  readonly ids: readonly string[];
  /** A launcher's spec with the arm on, before its floor. */
  spec(id: string): LauncherSpec;
  /** Pops a second of `spec` for launcher `id` (its `reloadMul` applied to its beat). */
  pps(spec: LauncherSpec, id: string): number;
  /** Pops a second of launcher `id` with the arm off (the arm never makes a launcher weaker). */
  armOff(id: string): number;
}

/** One launcher on the walk up the ladder. */
export interface FloorRow {
  readonly id: string;
  readonly payload: string;
  readonly before: number;
  readonly floor: number;
  readonly after: number;
  readonly lift: FloorLift | null;
  /** Its levers ran out before it reached its floor. */
  readonly short: boolean;
}

const median = (v: readonly number[]): number => {
  const s = [...v].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length === 0 ? 0 : s.length % 2 ? (s[m] ?? 0) : ((s[m - 1] ?? 0) + (s[m] ?? 0)) / 2;
};

/** The steps of a lever from just above `from` to `to`, rounded to hundredths. */
const steps = (from: number, to: number, by: number): number[] => {
  const out: number[] = [];
  for (let k = 1; k * by <= Math.abs(to - from) + 1e-9; k++)
    out.push(Math.round((from + Math.sign(to - from) * k * by) * 100) / 100);
  return out;
};

/** The smallest lift (in the lever order) that takes launcher `id` to `floor`, or every lever at its most. */
function liftTo(m: FloorModel, id: string, s: LauncherSpec, floor: number): FloorRow['lift'] {
  const base = m.pps(s, id);
  const reach = (l: FloorLift): number => m.pps(liftSpec(s, l), id);
  let more = 0;
  for (let k = 1; k <= FLOOR.moreMax; k++) {
    const l = { more: k, splash: 1, reload: 1 };
    const p = reach(l);
    if (p <= base + 1e-9) break;
    more = k;
    if (p >= floor) return l;
  }
  const splash = hasRadius(s) ? FLOOR.splashMax : 1;
  for (const g of hasRadius(s) ? steps(1, FLOOR.splashMax, FLOOR.splashStep) : []) {
    const l = { more, splash: g, reload: 1 };
    if (reach(l) >= floor) return l;
  }
  let last: FloorLift = { more, splash, reload: 1 };
  for (const r of steps(1, FLOOR.reloadMin, FLOOR.reloadStep)) {
    last = { more, splash, reload: r };
    if (reach(last) >= floor) return last;
  }
  return last;
}

/** Walks the ladder: every launcher's floor, the lift it needs (null: none) and what it pops after. */
export function deriveFloor(m: FloorModel): FloorRow[] {
  const rows: FloorRow[] = [];
  m.ids.forEach((id, i) => {
    const s = m.spec(id);
    const before = m.pps(s, id);
    const after = rows.map((r) => r.after);
    let floor = Math.max(m.armOff(id), FLOOR.share * median(after.slice(-FLOOR.window)));
    if (i === m.ids.length - 1 && after.length > 0) {
      const top = [...after].sort((a, b) => b - a);
      floor = Math.max(floor, median(top.slice(0, FLOOR.topCount)), top[0] ?? 0);
    }
    const need = before < floor * (1 - FLOOR.slack);
    const lift = need ? liftTo(m, id, s, floor) : null;
    const value = lift ? m.pps(liftSpec(s, lift), id) : before;
    rows.push({
      id,
      payload: s.id,
      before,
      floor,
      after: value,
      lift,
      // Within the slack it counts as reached (it was never lifted for so little).
      short: value < floor * (1 - FLOOR.slack) - 1e-9,
    });
  });
  return rows;
}

/** The generated table's text (`ladderFloor.data.ts`): one line a lifted launcher, in ladder order. */
export function floorTableText(rows: readonly FloorRow[]): string {
  const lines = rows
    .filter((r) => r.lift)
    .map((r) => {
      const l = r.lift as FloorLift;
      return `  ${r.id}: { more: ${l.more}, splash: ${l.splash}, reload: ${l.reload} },`;
    });
  return [
    '/**',
    ' * GENERATED by `tests/unit/ladderFloor.test.ts` (run it with WRITE_LADDER_FLOOR=1 to write it again):',
    ' * the ladder floor of `ladderFloor.ts`, one line a lifted launcher, read by `payGrowth.ts` with the',
    ' * `pay` arm on. Do not edit it by hand: the test fails when it no longer matches the catalogue and',
    ' * the pops model.',
    ' */',
    '',
    "import type { FloorLift } from './ladderFloor';",
    '',
    ...(lines.length > 0
      ? ['export const LADDER_FLOOR: Readonly<Record<string, FloorLift>> = {', ...lines, '};']
      : ['export const LADDER_FLOOR: Readonly<Record<string, FloorLift>> = {};']),
    '',
  ].join('\n');
}
