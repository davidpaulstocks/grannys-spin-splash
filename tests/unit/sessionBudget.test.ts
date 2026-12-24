/**
 * The session budget of docs/PFT_PASS_PLAN_2026-12-24.md section 1.3, on paper (P9, part a).
 *
 * `baseline` always runs: it records where the game stands today (world by world, for a child, a casual
 * and a competent player) and prints the table, so the numbers can be watched moving as the packages land.
 * `TARGET` states the plan's budget; it fails today and so is skipped until the packages have landed.
 * Run it with `PFT_TARGET=1 npx vitest run tests/unit/sessionBudget.test.ts` to see which holds fail.
 */

import { describe, expect, it } from 'vitest';

import {
  CASUAL_PULL,
  SESSION_PROFILES,
  sessionFor,
  worldAt,
  type SessionProfile,
} from '../../src/dev/sessionModel';

const profile = (n: SessionProfile['name']): SessionProfile =>
  SESSION_PROFILES.find((p) => p.name === n) as SessionProfile;
const row = (n: SessionProfile['name'], i: number) => sessionFor(profile(n))[i];
const fmt = (n: number): string => n.toFixed(1);

describe('session budget: baseline (today, always on)', () => {
  it('records every world of the first five for the three profiles', () => {
    const table: Record<string, Record<string, string>> = {};
    for (const p of SESSION_PROFILES) {
      const rows = sessionFor(p);
      expect(rows).toHaveLength(5);
      rows.forEach((r, i) => {
        expect(r.bossStartS).toBeGreaterThan(0);
        expect(r.fightS).toBeGreaterThan(0);
        expect(r.endS).toBeGreaterThan(r.startS);
        table[`${p.name} w${i + 1} ${r.place}`] = {
          start: fmt(r.startS),
          bossStart: fmt(r.bossStartS),
          fight: fmt(r.fightS),
          after: fmt(r.afterS),
          end: fmt(r.endS),
        };
      });
    }
    const pull = sessionFor(profile('casual'), 5, CASUAL_PULL);
    pull.forEach((r, i) => {
      table[`casual-pull w${i + 1} ${r.place}`] = {
        start: fmt(r.startS),
        bossStart: fmt(r.bossStartS),
        fight: fmt(r.fightS),
        after: fmt(r.afterS),
        end: fmt(r.endS),
      };
    });
    console.info('[session budget baseline] seconds from the session start');
    console.table(table);
  });
});

describe.skipIf(!process.env.PFT_TARGET)(
  'session budget: TARGET (fails today; enable with PFT_TARGET=1)',
  () => {
    it('Garden: boss met by 27 s driven and by 40 s slow', () => {
      expect(row('competent', 0)?.bossStartS).toBeLessThanOrEqual(27);
      expect(row('casual', 0)?.bossStartS).toBeLessThanOrEqual(40);
    });

    it('Garden boss: casual lob beats him in 22 s, child lob in 28 s, a skilled player no faster than 8 s', () => {
      expect(row('casual', 0)?.fightS).toBeLessThanOrEqual(22);
      expect(row('child', 0)?.fightS).toBeLessThanOrEqual(28);
      expect(row('competent', 0)?.fightS).toBeGreaterThanOrEqual(8);
    });

    it('Kitchen and Workshop bosses: casual at most 28 and 32 s, child at most 34 and 38 s', () => {
      expect(row('casual', 1)?.fightS).toBeLessThanOrEqual(28);
      expect(row('child', 1)?.fightS).toBeLessThanOrEqual(34);
      expect(row('casual', 2)?.fightS).toBeLessThanOrEqual(32);
      expect(row('child', 2)?.fightS).toBeLessThanOrEqual(38);
    });

    it('Kitchen and Workshop bosses start by 30 s driven and 45 s slow', () => {
      for (const i of [1, 2]) {
        expect(row('competent', i)?.bossStartS).toBeLessThanOrEqual(30);
        expect(row('casual', i)?.bossStartS).toBeLessThanOrEqual(45);
      }
    });

    it('worlds 4 and 5: a casual puller beats the boss in 40 s, a casual lobber in 55 s; boss met by 42 s driven', () => {
      const lob = sessionFor(profile('casual'));
      const pull = sessionFor(profile('casual'), 5, CASUAL_PULL);
      for (const i of [3, 4]) {
        expect(pull[i]?.fightS).toBeLessThanOrEqual(40);
        expect(lob[i]?.fightS).toBeLessThanOrEqual(55);
        expect(row('competent', i)?.bossStartS).toBeLessThanOrEqual(42);
      }
    });

    it('the casual session: Garden freed by 70 s, Kitchen by 155 s, in the third world at 3:00 and the fourth at 4:00', () => {
      const rows = sessionFor(profile('casual'));
      expect(rows[0]?.endS).toBeLessThanOrEqual(70);
      expect(rows[1]?.endS).toBeLessThanOrEqual(155);
      expect(worldAt(rows, 180)).toBeGreaterThanOrEqual(2);
      expect(worldAt(rows, 240)).toBeGreaterThanOrEqual(3);
    });

    it('the child session is at least in the Kitchen by 2:00 and the Workshop by 3:30', () => {
      const rows = sessionFor(profile('child'));
      expect(worldAt(rows, 120)).toBeGreaterThanOrEqual(1);
      expect(worldAt(rows, 210)).toBeGreaterThanOrEqual(2);
    });

    it('no world is longer than 80 s for a casual player', () => {
      for (const r of sessionFor(profile('casual')))
        expect(r.endS - r.startS).toBeLessThanOrEqual(80);
    });
  },
);
