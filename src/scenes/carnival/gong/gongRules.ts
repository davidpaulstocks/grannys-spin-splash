/** The Gong's rules (pure): what a strike does, when it may be struck, which family comes next, the rare roll. */

import type { Rng } from '../behaviours';
import { FAMILY_IDS, GONG, GONG_FAMILIES, GONG_REPORT_USES } from './gong.data';

export type GongPhase = 'waves' | 'boss' | 'results';
/** What a strike does: switch the wave and the weather, change only the weather and music, or nothing. */
export type GongEffect = 'switch' | 'ambience' | 'none';

export interface FamilyMark {
  readonly family: string;
  readonly atMs: number;
}

/** What a strike does in a phase: never a boss's wave (the weather and music only). */
export function gongEffect(phase: GongPhase): GongEffect {
  if (phase === 'waves') return 'switch';
  if (phase === 'boss') return 'ambience';
  return 'none';
}

/** Ms until the Gong is next worth anything; 0 when ready. `lastAtMs` is null before the first strike. */
export function cooldownLeft(lastAtMs: number | null, nowMs: number): number {
  if (lastAtMs === null) return 0;
  return Math.max(0, GONG.cooldownMs - (nowMs - lastAtMs));
}

/** The family a def belongs to, or null. */
export function familyOf(defId: string): string | null {
  for (const id of FAMILY_IDS) if (GONG_FAMILIES[id]?.includes(defId)) return id;
  return null;
}

/** The family most of `defIds` belong to (ties: the first in family order), or null if none do. */
export function dominantFamily(defIds: readonly string[]): string | null {
  const counts = new Map<string, number>();
  for (const d of defIds) {
    const f = familyOf(d);
    if (f) counts.set(f, (counts.get(f) ?? 0) + 1);
  }
  let best: string | null = null;
  let n = 0;
  for (const id of FAMILY_IDS) {
    const c = counts.get(id) ?? 0;
    if (c > n) {
      best = id;
      n = c;
    }
  }
  return best;
}

/**
 * The family to switch to: never `current`, and never one seen in the last minute if another
 * exists; a random choice among what is left.
 */
export function pickFamily(
  current: string | null,
  seen: readonly FamilyMark[],
  nowMs: number,
  rng: Rng,
): string {
  const recent = new Set(seen.filter((m) => nowMs - m.atMs < GONG.memoryMs).map((m) => m.family));
  let pool = FAMILY_IDS.filter((f) => f !== current && !recent.has(f));
  if (pool.length === 0) pool = FAMILY_IDS.filter((f) => f !== current);
  if (pool.length === 0) pool = [...FAMILY_IDS];
  return pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))] ?? FAMILY_IDS[0] ?? '';
}

/** Whether use number `use` (1-based, this one counted) brings the rare creature: 1 in six, never before the third use. */
export function rareComes(use: number, rng: Rng): boolean {
  return use >= GONG.rareAfterUses && rng() < 1 / GONG.rareOneIn;
}

/** The funnel name for use number `use` (`1`, `3`, `10`), or null when that use is not reported. */
export function reportedUse(use: number): string | null {
  return GONG_REPORT_USES.includes(use) ? String(use) : null;
}

/** Which weather a strike flips to (alternates). */
export function weatherIndex(use: number, tints: number): number {
  return use % tints;
}

/** Reads the Gong's factor from a query string: `?arm=gong:on` (anything else is off). */
export function gongArmFrom(search: string): 'on' | 'off' {
  const raw = new URLSearchParams(search).get('arm');
  if (!raw) return 'off';
  for (const pair of raw.split(',')) {
    const [name, arm] = pair.split(':');
    if (name === 'gong') return arm === 'on' ? 'on' : 'off';
  }
  return 'off';
}
