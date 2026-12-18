/**
 * Who moves, and how, on a wall of `n` musicians at a place (pure, unit-tested). The plan follows
 * the journey (the Garden teaches aiming first; later places mix more kinds, with pop-ups from the
 * eighth), never moves more than half the band, never moves the newest seat or the ghost seat, and
 * gives every mover a path that cannot touch anyone else (railRules.ts). It is deterministic, so a
 * musician keeps its motion as the band grows.
 */

import {
  COVER_STEP_SHARE,
  MAX_MOVING_SHARE,
  MIN_BELT_SEATS,
  MIN_RANGE_PX,
  PLACE_RULES,
  POP_FROM_PLACE,
  SECOND_POP_FROM_PLACE,
  type MotionRule,
} from './motion.data';
import type { Body, PlanInput, SeatMotion } from './motion.types';
import { bobRange, orbitRange, swayRange, type Swept } from './railRules';

const TURN = Math.PI * 2;
const HASH_A = 2654435761;
const HASH_B = 40503;
const HASH_RANGE = 1000;
/** What a rule falls back to, in order, when no seat has room for its kind. */
const FALLBACK: Record<MotionRule['kind'], readonly MotionRule['kind'][]> = {
  sway: ['sway'],
  bob: ['bob', 'sway'],
  orbit: ['orbit', 'bob', 'sway'],
  conveyor: [],
  pop: ['pop'],
};

/** A stable pseudo-random share (0 to 1) for a seat and a salt. */
export function seatHash(seat: number, salt: number): number {
  const h = (Math.imul(seat + 1, HASH_A) ^ Math.imul(salt + 1, HASH_B)) >>> 0;
  return (h % HASH_RANGE) / HASH_RANGE;
}

/** What a place at `placeIndex` moves: its own list for the first places, a growing mix after. */
export function rulesFor(placeIndex: number): readonly MotionRule[] {
  const own = PLACE_RULES[placeIndex];
  if (own) return own;
  const rules: MotionRule[] = [{ kind: 'sway', fromSeated: 3 }];
  // A pop-up is a place's special: from the eighth it comes right after the first slider, before the rest.
  if (placeIndex >= POP_FROM_PLACE) rules.push({ kind: 'pop', fromSeated: 5 });
  rules.push(
    { kind: 'bob', fromSeated: 4 },
    { kind: 'orbit', fromSeated: 4 },
    { kind: 'conveyor', fromSeated: 5 },
  );
  if (placeIndex >= 6) rules.push({ kind: 'sway', fromSeated: 6 });
  if (placeIndex >= POP_FROM_PLACE + 2) rules.push({ kind: 'orbit', fromSeated: 8 });
  if (placeIndex >= SECOND_POP_FROM_PLACE) rules.push({ kind: 'pop', fromSeated: 8 });
  return rules;
}

/** Rows of seats: those whose homes sit at one height, left to right. */
export function rowsOf(homes: readonly Body[]): readonly (readonly number[])[] {
  const order = homes.map((_, i) => i).sort((a, b) => (homes[a]?.y ?? 0) - (homes[b]?.y ?? 0));
  const rows: number[][] = [];
  for (const i of order) {
    const h = homes[i];
    if (!h) continue;
    const last = rows[rows.length - 1];
    const first = last ? homes[last[0] ?? 0] : undefined;
    if (last && first && Math.abs(first.y - h.y) < Math.min(first.r, h.r) * 0.6) last.push(i);
    else rows.push([i]);
  }
  return rows.map((row) => row.sort((a, b) => (homes[a]?.x ?? 0) - (homes[b]?.x ?? 0)));
}

/** The belt a row makes: from half a cell before its first seat to half a cell past its last, and the cell. */
function beltOf(
  row: readonly number[],
  homes: readonly Body[],
): { left: number; right: number; cell: number } {
  const xs = row.map((i) => homes[i]?.x ?? 0);
  let cell = Infinity;
  for (let k = 1; k < xs.length; k++) cell = Math.min(cell, (xs[k] ?? 0) - (xs[k - 1] ?? 0));
  return { left: (xs[0] ?? 0) - cell / 2, right: (xs[xs.length - 1] ?? 0) + cell / 2, cell };
}

/** The plan: one entry a seat, null for one that stands still. */
export function planMotion(input: PlanInput): readonly (SeatMotion | null)[] {
  const { homes, bounds, placeIndex } = input;
  const n = homes.length;
  const plan: (SeatMotion | null)[] = homes.map(() => null);
  const swept: Swept[] = homes.map((h) => ({ ...h, rx: 0, ry: 0 }));
  const fixed: Swept[] = input.obstacles.map((o) => ({ ...o, rx: 0, ry: 0 }));
  const cap = Math.floor(n * MAX_MOVING_SHARE);
  const newest = n - 1;
  let moving = 0;
  const others = (self: number): Swept[] => [...fixed, ...swept.filter((_, j) => j !== self)];
  const rules = rulesFor(placeIndex).filter((r) => r.fromSeated <= n);
  const rowsAll = rowsOf(homes);

  // Belts first: a whole row, never the row of the newest seat or of the ghost seat.
  rules.forEach((rule, k) => {
    if (rule.kind !== 'conveyor') return;
    const eligible = rowsAll.filter((row) => {
      const rowY = homes[row[0] ?? 0]?.y ?? 0;
      const rowR = homes[row[0] ?? 0]?.r ?? 0;
      return (
        row.length >= MIN_BELT_SEATS &&
        moving + row.length <= cap &&
        !row.includes(newest) &&
        row.every((i) => plan[i] === null) &&
        fixed.every((o) => Math.abs(o.y - rowY) >= o.r + rowR)
      );
    });
    const row = eligible[Math.floor(seatHash(k, placeIndex) * eligible.length)];
    if (!row) return;
    const belt = beltOf(row, homes);
    for (const i of row) {
      plan[i] = {
        kind: 'conveyor',
        rx: belt.cell,
        ry: 0,
        start: 0,
        dir: k % 2 === 0 ? 1 : -1,
        belt: { left: belt.left, right: belt.right },
      };
      const h = homes[i];
      if (h) swept[i] = { ...h, rx: belt.right - belt.left, ry: 0 };
    }
    moving += row.length;
  });

  // Then single instruments, in the order of the place's list.
  rules.forEach((rule, k) => {
    if (rule.kind === 'conveyor' || moving >= cap) return;
    const seats = rule.seat !== undefined ? [rule.seat] : homes.map((_, i) => i);
    const order = seats
      .filter((i) => i < newest && plan[i] === null)
      .sort((a, b) => seatHash(a, k + placeIndex) - seatHash(b, k + placeIndex));
    // A kind the wall has no room for gives way to a slide (a bob to a slide, an orbit to a bob, then a slide).
    for (const kind of FALLBACK[rule.kind]) {
      for (const i of order) {
        const home = homes[i];
        if (!home) continue;
        const m = singleFor(kind, i, k + placeIndex, home, others(i), bounds);
        if (!m) continue;
        plan[i] = m;
        swept[i] = { ...home, rx: m.rx, ry: m.ry };
        moving++;
        return;
      }
    }
  });
  return plan;
}

/** A slide, bob, orbit or pop-up for `home`, or null when its neighbours leave it too little room. */
function singleFor(
  kind: MotionRule['kind'],
  seat: number,
  salt: number,
  home: Body,
  others: readonly Swept[],
  bounds: PlanInput['bounds'],
): SeatMotion | null {
  const start = seatHash(seat, salt + 7) * TURN;
  const base = { start, dir: 1 as const, belt: null };
  if (kind === 'sway') {
    const rx = swayRange(home, others, bounds);
    return rx >= MIN_RANGE_PX ? { ...base, kind, rx, ry: 0 } : null;
  }
  if (kind === 'bob') {
    const ry = bobRange(home, others, bounds);
    return ry >= MIN_RANGE_PX ? { ...base, kind, rx: 0, ry } : null;
  }
  if (kind === 'orbit') {
    const ellipse = orbitRange(home, others, bounds);
    return ellipse ? { ...base, kind, ...ellipse } : null;
  }
  return { ...base, kind: 'pop', rx: 0, ry: 0, start: seatHash(seat, salt + 7) };
}

/** How many musicians move under `plan`. */
export function movingCount(plan: readonly (SeatMotion | null)[]): number {
  return plan.filter((m) => m !== null).length;
}

/**
 * Circles covering every place the plan can take the instruments, so the blaster crate keeps out of
 * their way: the swept paths of the sliders, bobbers and orbiters, and each belt's whole row.
 */
export function sweptCircles(
  plan: readonly (SeatMotion | null)[],
  homes: readonly Body[],
): readonly Body[] {
  const out: Body[] = [];
  const doneBelts = new Set<number>();
  plan.forEach((m, i) => {
    const h = homes[i];
    if (!m || !h || m.kind === 'pop') return;
    const step = Math.max(8, h.r * COVER_STEP_SHARE);
    if (m.kind === 'conveyor' && m.belt) {
      if (doneBelts.has(m.belt.left)) return;
      doneBelts.add(m.belt.left);
      for (let x = m.belt.left + h.r; x <= m.belt.right - h.r + 0.1; x += step) {
        out.push({ x, y: h.y, r: h.r });
      }
      return;
    }
    const cover = Math.max(m.rx, m.ry);
    for (let t = -cover; t <= cover + 0.1; t += step) {
      out.push({ x: h.x + (m.rx >= m.ry ? t : 0), y: h.y + (m.rx >= m.ry ? 0 : t), r: h.r });
    }
    if (m.kind === 'orbit') {
      out.push({ x: h.x, y: h.y + m.ry, r: h.r }, { x: h.x, y: h.y - m.ry, r: h.r });
    }
  });
  return out;
}
