/**
 * Which world the wheel hands over next (pure, unit-tested; docs/WHEEL_OF_WORLDS_STRATEGY_2026-12-31.md
 * and the owner's pool rule). The result is chosen BEFORE the spin shows and saved, so the spin is
 * theatre over a fair choice and a reload cannot re-roll.
 *
 * Pool rule: a freed world is never offered while any world not yet freed remains. Worlds never
 * started come first, then worlds started and lost; only when all 25 are freed does the next lap begin
 * (everything except the world just played). Fairness gate: how hard a world may be follows the
 * stage the next world will be played at (worlds freed): a gentle showcase of eight for the early
 * stages, gentle and middle tiers next, everything from the twelfth; when a gate leaves nothing in the
 * class, it relaxes outward to the nearest allowed tier rather than offering a repeat.
 */

import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import type { WheelNext, WheelSegment } from '../../../types/save';
import {
  CONTRAST_WEIGHT,
  FIRST_SPIN,
  GOLD,
  POOL_STAGES,
  SEGMENTS_MAX,
  SHOWCASE,
  WORLD_LOOK,
  WORLD_TIER,
} from './wheel.data';

/** Everything the choice depends on. */
export interface ChooseInput {
  /** Worlds freed in this lap, not counting `current`. */
  readonly done: ReadonlySet<string>;
  /** Worlds started in this lap and not freed (lost or left). */
  readonly started: ReadonlySet<string>;
  /** The world being played now (the choice is made while it plays). */
  readonly current: string;
  /** Spins landed so far, ever. */
  readonly spins: number;
  /** Freed in a row this session with no villain win. */
  readonly streak: number;
  /** A number in [0, 1) per call, in order. */
  readonly rng: () => number;
}

/** A small seeded generator (mulberry32). */
export function seededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Every world id on the map. */
export const ALL_WORLDS: readonly string[] = MAP_PLACES.map((p) => p.id);

/** The gates, narrowest first: the first spin's three, the showcase, tier 1, tiers 1 and 2, all. */
const GATES: readonly ((id: string) => boolean)[] = [
  (id) => FIRST_SPIN.includes(id),
  (id) => SHOWCASE.includes(id),
  (id) => (WORLD_TIER[id] ?? 3) <= 1,
  (id) => (WORLD_TIER[id] ?? 3) <= 2,
  () => true,
];

/** The first gate a player who will have freed `freedAfter` worlds (and has landed `spins`) starts at. */
export function startGate(freedAfter: number, spins: number): number {
  if (freedAfter <= 1 && spins === 0) return 0;
  if (freedAfter <= POOL_STAGES.showcaseTo) return 1;
  if (freedAfter < POOL_STAGES.allFrom) return 3;
  return 4;
}

/** The set the wheel draws from, the gate it settled at, and whether it is a new lap. */
export interface Pool {
  readonly ids: readonly string[];
  readonly gate: number;
  readonly lapTwo: boolean;
}

/** The candidates: never-started worlds first, then lost ones, each relaxing the tier gate outward before giving up the class. */
export function poolFor(i: Pick<ChooseInput, 'done' | 'started' | 'current' | 'spins'>): Pool {
  let remaining = ALL_WORLDS.filter((id) => !i.done.has(id) && id !== i.current);
  let lapTwo = false;
  let started = i.started;
  if (remaining.length === 0) {
    lapTwo = true;
    remaining = ALL_WORLDS.filter((id) => id !== i.current);
    started = new Set();
  }
  const freedAfter = lapTwo ? ALL_WORLDS.length : i.done.size + 1;
  const from = startGate(freedAfter, i.spins);
  const classes = [
    remaining.filter((id) => !started.has(id)),
    remaining.filter((id) => started.has(id)),
  ];
  for (const cls of classes) {
    for (let g = from; g < GATES.length; g++) {
      const ids = cls.filter(GATES[g] as (id: string) => boolean);
      if (ids.length > 0) return { ids, gate: g, lapTwo };
    }
  }
  return { ids: remaining, gate: GATES.length - 1, lapTwo };
}

/** How much the world `id` is favoured as the one after `last`: indoor and night each unlike the last add to its weight. */
export function contrastWeight(last: string, id: string): number {
  const a = WORLD_LOOK[last];
  const b = WORLD_LOOK[id];
  if (!a || !b) return 1;
  return 1 + CONTRAST_WEIGHT * (Number(a.indoor !== b.indoor) + Number(a.night !== b.night));
}

/** A weighted pick (the weights are positive). */
function pickWeighted(
  ids: readonly string[],
  weight: (id: string) => number,
  rng: () => number,
): string {
  const total = ids.reduce((s, id) => s + weight(id), 0);
  let r = rng() * total;
  for (const id of ids) {
    r -= weight(id);
    if (r < 0) return id;
  }
  return ids[ids.length - 1] as string;
}

/** A seeded shuffle (Fisher-Yates) of a copy. */
function shuffled<T>(items: readonly T[], rng: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

/**
 * Chooses the next world and the segments the wheel will show. The winner sits at a random place round
 * the wheel; the segment the pointer crawls past just before it (the near miss) is the golden decoy
 * from the third spin on, else a neighbour; one in five spins from the third on is itself golden, and
 * a streak of three is golden for certain.
 */
export function chooseNext(i: ChooseInput): WheelNext & { readonly lapTwo: boolean } {
  const pool = poolFor(i);
  const winner = pickWeighted(pool.ids, (id) => contrastWeight(i.current, id), i.rng);
  const others = shuffled(
    pool.ids.filter((id) => id !== winner),
    i.rng,
  ).slice(0, SEGMENTS_MAX - 1);
  // A short pool is topped up with decoys so the wheel always has a full ring: worlds not yet freed first, then any but the one being played. A decoy is never the winner.
  if (others.length < SEGMENTS_MAX - 1) {
    const used = new Set([winner, i.current, ...others]);
    const spare = shuffled(
      ALL_WORLDS.filter((id) => !used.has(id)),
      i.rng,
    ).sort((a, b) => Number(i.done.has(a)) - Number(i.done.has(b)));
    others.push(...spare.slice(0, SEGMENTS_MAX - 1 - others.length));
  }
  const golden =
    i.spins >= GOLD.fromSpin && (i.streak >= GOLD.streakForGold || i.rng() < GOLD.chance);
  const ids = shuffled([winner, ...others], i.rng);
  const n = ids.length;
  const at = ids.indexOf(winner);
  // The pointer passes segments in descending index: the one passed just before the winner is at+1.
  const decoy = n > 1 ? (at + 1) % n : -1;
  const ring: WheelSegment[] = ids.map((id, k) => ({
    id,
    gold: i.spins >= GOLD.fromSpin && (golden ? id === winner : k === decoy),
  }));
  return { id: winner, from: i.current, gold: golden, ring, spin: i.spins, lapTwo: pool.lapTwo };
}
