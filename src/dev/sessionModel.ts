/**
 * Dev-only, pure: a first session on paper. Chains the game's own world timeline (`paceTimeline`), the
 * boss fight model (`fightBoss`) and the win and cage timings for the first worlds, for a child, a
 * casual and a competent player, so a whole minute-by-minute budget can be asserted without a browser
 * (`tests/unit/sessionBudget.test.ts`, docs/PFT_PASS_PLAN_2026-12-24.md section 1.3). Nothing here
 * changes a game rule: it only reads the same tables the game plays from.
 */

import { MAP_PLACES } from '../entities/world/mapPlaces.data';
import { CAGE } from '../scenes/carnival/carnival.data';
import { bossRowForPlace } from '../scenes/carnival/bosses/placeBossRules';
import { fightBoss, SKILLED, type PlayerProfile } from '../scenes/carnival/skill/bossFightModel';
import { paceTimeline } from '../scenes/carnival/waves/paceTimeline';
import { DRIVEN } from '../scenes/carnival/waves/placePace.data';
import { totalMs } from '../scenes/carnival/win/beatRules';
import { WIN_BEATS } from '../scenes/carnival/win/win.data';

/** A session profile: how it fights a boss and how slowly it clears a wave (ms after the last creature is thrown). */
export interface SessionProfile {
  readonly name: 'child' | 'casual' | 'competent';
  readonly fight: PlayerProfile;
  readonly clearLagMs: number;
}

/** The plan's profiles (section 6): a child who lobs every 1.8 s and hits half, a casual every 1.2 s at 65%, a decent drawn-back player. */
export const SESSION_PROFILES: readonly SessionProfile[] = [
  {
    name: 'child',
    clearLagMs: 8000,
    fight: {
      name: 'child-lob',
      everyMs: 1800,
      pulls: false,
      power: 0,
      perfectShare: 0,
      accuracy: 0.5,
      weakShare: 0.5,
    },
  },
  {
    name: 'casual',
    clearLagMs: 6000,
    fight: {
      name: 'casual-lob',
      everyMs: 1200,
      pulls: false,
      power: 0,
      perfectShare: 0,
      accuracy: 0.65,
      weakShare: 0.65,
    },
  },
  { name: 'competent', clearLagMs: DRIVEN.clearLagMs, fight: SKILLED },
];

/** A casual player who pulls back (one drag a second and a half, most pulled well): the model's "casual puller". */
export const CASUAL_PULL: PlayerProfile = {
  name: 'casual-pull',
  everyMs: 1500,
  pulls: true,
  power: 0.6,
  perfectShare: 0.1,
  accuracy: 0.65,
  weakShare: 0.65,
};

/** One world of a session, seconds, all from the world's first frame unless noted. */
export interface WorldRow {
  readonly place: string;
  /** Seconds into the session the world's first frame is. */
  readonly startS: number;
  readonly bossStartS: number;
  readonly fightS: number;
  /** Cage (it frees itself after `CAGE.finalAutoMs`) plus the win card to the next world's first frame. */
  readonly afterS: number;
  /** Seconds into the session the next world begins. */
  readonly endS: number;
}

/** Cage then win card, seconds. The win card is skippable by a press; the model plays it out. */
export function afterBossS(): number {
  return (CAGE.finalAutoMs + totalMs(WIN_BEATS)) / 1000;
}

/** The first `worlds` worlds of a session for `profile`; `fight` overrides how it fights (default the profile's own). */
export function sessionFor(
  profile: SessionProfile,
  worlds = 5,
  fight: PlayerProfile = profile.fight,
): WorldRow[] {
  const driven = DRIVEN as { clearLagMs: number };
  const keep = driven.clearLagMs;
  driven.clearLagMs = profile.clearLagMs;
  try {
    const rows: WorldRow[] = [];
    let t = 0;
    for (const p of MAP_PLACES.slice(0, worlds)) {
      const bossStartS = paceTimeline(p.id, 1).bossStartMs / 1000;
      const fightS = fightBoss(p.id, fight).ms / 1000;
      const afterS = afterBossS();
      const endS = t + bossStartS + fightS + afterS;
      rows.push({ place: p.id, startS: t, bossStartS, fightS, afterS, endS });
      t = endS;
    }
    return rows;
  } finally {
    driven.clearLagMs = keep;
  }
}

/** The world a session is in at `atS`, as an index (0 is the first). */
export function worldAt(rows: readonly WorldRow[], atS: number): number {
  const i = rows.findIndex((r) => atS < r.endS);
  return i < 0 ? rows.length : i;
}

/** The boss row's patience-free hit points, for the baseline printout. */
export function bossHp(place: string): number {
  return bossRowForPlace(place).hp;
}
