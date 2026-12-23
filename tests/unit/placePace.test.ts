import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { WAVES_PER_ROUND } from '../../src/scenes/carnival/carnival.data';
import { featurePlan } from '../../src/scenes/carnival/setpiece/setPieceRules';
import { WaveDirector } from '../../src/scenes/carnival/waveDirector';
import { FORMATION_BY_LAUNCHER } from '../../src/scenes/carnival/waves/formationRules';
import { longestQuiet, paceTimeline } from '../../src/scenes/carnival/waves/paceTimeline';
import {
  OPENING_PACES,
  PACE_TARGETS,
  PLAIN_PACE,
} from '../../src/scenes/carnival/waves/placePace.data';
import { lastSlot, nextSlot, paceFor } from '../../src/scenes/carnival/waves/placePace';
import {
  gateLockProgress,
  lockLitByClear,
  nextThemeFor,
} from '../../src/scenes/carnival/waves/waveRules';

const FIRST = MAP_PLACES.slice(0, OPENING_PACES.length).map((p) => p.id);
/** Every group size a launcher brings, sideways and upright, and no groups at all. */
const GROUPS = [
  1,
  ...new Set(Object.values(FORMATION_BY_LAUNCHER).flatMap((r) => [r.wide, r.tall])),
];

describe('the pace of a world', () => {
  it('every opening pace starts at slot 1, climbs, lights its padlocks on waves it plays', () => {
    for (const p of [...OPENING_PACES, PLAIN_PACE]) {
      expect(p.slots[0]).toBe(1);
      p.slots.forEach((s, i) => i > 0 && expect(s).toBeGreaterThan(p.slots[i - 1] ?? 0));
      expect(p.slots[p.slots.length - 1]).toBeLessThanOrEqual(WAVES_PER_ROUND);
      for (const w of p.lockAfter) expect(p.slots).toContain(w);
      // The padlock after the last wave is the boss's: the two wave padlocks come before it.
      expect(Math.max(...p.lockAfter)).toBeLessThan(p.slots[p.slots.length - 1] ?? 0);
      expect(p.lockAfter[0]).toBeLessThan(p.lockAfter[1]);
    }
  });

  it('the first worlds are shorter; from the fourth on a round is the plain five waves', () => {
    expect(paceFor('garden').slots.length).toBeLessThan(WAVES_PER_ROUND);
    expect(paceFor(MAP_PLACES[3]?.id ?? '')).toBe(PLAIN_PACE);
    expect(paceFor('nowhere')).toBe(PLAIN_PACE);
    expect(lastSlot('jungle')).toBe(5);
    expect(nextSlot('garden', 3)).toBeNull();
    expect(nextThemeFor('garden', 3, 0)).toBeNull();
  });

  it('padlocks light at the clears the world names', () => {
    const [a, b] = paceFor('garden').lockAfter;
    expect(lockLitByClear(a, 'garden')).toBe(0);
    expect(lockLitByClear(b, 'garden')).toBe(1);
    // Before the first wave's clear no padlock; after it, the first.
    const after = gateLockProgress(0, 0, a, paceFor('garden').lockAfter);
    expect(after).toBeGreaterThanOrEqual(12);
    expect(gateLockProgress(999, 0, 0, paceFor('garden').lockAfter)).toBeLessThan(12);
  });

  it('no feature is planned for a wave the world skips', () => {
    for (const id of FIRST)
      for (const f of featurePlan(id, 0)) expect(paceFor(id).slots).toContain(f.wave);
  });
});

describe('a driven player in the first three worlds', () => {
  it(`breaks the first padlock by ${PACE_TARGETS.firstPadlockMs / 1000} s and meets the boss by ${PACE_TARGETS.bossStartMs / 1000} s`, () => {
    for (const id of FIRST)
      for (const g of GROUPS) {
        const t = paceTimeline(id, g);
        expect(t.firstPadlockMs, `${id} group ${g}`).toBeLessThanOrEqual(
          PACE_TARGETS.firstPadlockMs,
        );
        expect(t.bossStartMs, `${id} group ${g}`).toBeLessThanOrEqual(PACE_TARGETS.bossStartMs);
      }
  });

  it('meets something new (a padlock, a set piece, a big moment, the boss) at least every 16 s', () => {
    for (const id of FIRST)
      for (const g of GROUPS) {
        const q = longestQuiet(paceTimeline(id, g).beats, ['padlock', 'piece', 'moment', 'boss']);
        expect(q, `${id} group ${g}`).toBeLessThanOrEqual(PACE_TARGETS.newEveryMs);
      }
  });

  it('a later world keeps its full round (five waves, the boss well after a minute of waves)', () => {
    const t = paceTimeline('jungle', 4);
    expect(t.beats.filter((b) => b.what === 'wave')).toHaveLength(5);
    expect(t.bossStartMs).toBeGreaterThan(PACE_TARGETS.bossStartMs);
  });
});

describe('the director plays only the slots a world plays', () => {
  it('Garden: wave 1, 2, 3, then the calm and the boss; a retry replays wave 3; the next lap starts at slot 1', () => {
    const d = new WaveDirector(() => 0.5, 'garden');
    expect(d.wave).toBe(1);
    d.nextRound();
    expect(d.wave).toBe(2);
    d.nextRound();
    expect(d.wave).toBe(3);
    d.retryRound();
    expect(d.wave).toBe(3);
    d.nextRound();
    expect(d.wave).toBe(6);
  });

  it('Kitchen skips slot 4', () => {
    const d = new WaveDirector(() => 0.5, 'kitchen');
    d.nextRound();
    d.nextRound();
    expect(d.wave).toBe(3);
    d.nextRound();
    expect(d.wave).toBe(5);
  });
});

// The numbers, printed for the docs.
describe('timeline read-out', () => {
  it('prints', () => {
    for (const id of [...FIRST, 'toyshop'])
      for (const g of [1, 3, 4]) {
        const t = paceTimeline(id, g);
        console.info(
          id,
          g,
          'padlock',
          Math.round(t.firstPadlockMs / 100) / 10,
          'boss',
          Math.round(t.bossStartMs / 100) / 10,
          t.beats.map((b) => `${b.what}@${Math.round(b.ms / 100) / 10}`).join(' '),
        );
      }
  });
});
