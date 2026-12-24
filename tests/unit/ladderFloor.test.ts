/**
 * The ladder floor (round 3, behind the `pay` arm; `launchers/payloads/ladderFloor.ts`): walking the
 * ladder, each launcher reaches 0.9 of the median of the five before it (after their floors) and never
 * less than it pops with the arm off, lifted by its own lever in order (more of what it throws, a
 * wider splash up to 1.5 times and never past 320 px, then a reload down to 0.6 of its beat); the last
 * launcher is the best. The lifts are one generated table: this test derives it again from the
 * catalogue and the pops model and fails when the table is stale. Write it again with
 * `WRITE_LADDER_FLOOR=1 npx vitest run tests/unit/ladderFloor.test.ts`.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { RARITY_ORDER } from '../../src/entities/gun/gun.types';
import { LAUNCHER_CATALOG, rowOf } from '../../src/scenes/carnival/launchers/catalogRules';
import { ENGINES } from '../../src/scenes/carnival/launchers/engine.data';
import { launcherPowerAt } from '../../src/scenes/carnival/launchers/launcherDefs';
import { launcherFor } from '../../src/scenes/carnival/launchers/launcherRules';
import type { LauncherSpec } from '../../src/scenes/carnival/launchers/launcher.types';
import {
  deriveFloor,
  floorTableText,
  liftSpec,
  withMore,
  withSplash,
  type FloorModel,
} from '../../src/scenes/carnival/launchers/payloads/ladderFloor';
import { LADDER_FLOOR } from '../../src/scenes/carnival/launchers/payloads/ladderFloor.data';
import { FLOOR } from '../../src/scenes/carnival/launchers/payloads/payload3.data';
import { popsPerSecond } from '../../src/scenes/carnival/launchers/payloads/popRate';
import { autoCadenceMs } from '../../src/scenes/carnival/controls/autoFireRules';

const TABLE = 'src/scenes/carnival/launchers/payloads/ladderFloor.data.ts';

const facts = (id: string) => {
  const r = rowOf(id);
  if (!r) throw new Error(id);
  return { id, rarityRank: RARITY_ORDER.indexOf(r.rarity), powerRating: launcherPowerAt(r.order) };
};
const beat = (id: string): number => ENGINES[rowOf(id)?.engine ?? 'sling'].beatMs;
const pps = (s: LauncherSpec, id: string): number =>
  popsPerSecond(s, beat(id) * (s.reloadMul ?? 1));

const MODEL: FloorModel = {
  ids: LAUNCHER_CATALOG.map((r) => r.id),
  spec: (id) => launcherFor(facts(id), true, false),
  pps,
  armOff: (id) => pps(launcherFor(facts(id), false), id),
};
const rows = deriveFloor(MODEL);

describe('the ladder floor', () => {
  it('is the generated table, derived again from the catalogue and the model', () => {
    const text = floorTableText(rows);
    if (process.env.WRITE_LADDER_FLOOR) writeFileSync(TABLE, text);
    expect(readFileSync(TABLE, 'utf8'), 'stale: run with WRITE_LADDER_FLOOR=1').toBe(text);
  });

  it('lifts a launcher only when it is short, and then to its floor or as far as its levers reach', () => {
    for (const r of rows) {
      if (!r.lift) expect(r.before, r.id).toBeGreaterThanOrEqual(r.floor * (1 - FLOOR.slack));
      else expect(r.after, r.id).toBeGreaterThan(r.before);
      if (!r.short)
        expect(r.after, r.id).toBeGreaterThanOrEqual(r.floor * (1 - FLOOR.slack) - 1e-9);
      else
        expect(r.lift, `${r.id} short with levers left`).toMatchObject({ reload: FLOOR.reloadMin });
    }
  });

  it('uses only a launcher’s own levers, within their caps', () => {
    for (const r of rows.filter((q) => q.lift)) {
      const l = r.lift;
      if (!l) continue;
      expect(l.more).toBeGreaterThanOrEqual(0);
      expect(l.more).toBeLessThanOrEqual(FLOOR.moreMax);
      expect(l.splash).toBeGreaterThanOrEqual(1);
      expect(l.splash).toBeLessThanOrEqual(FLOOR.splashMax);
      expect(l.reload).toBeGreaterThanOrEqual(FLOOR.reloadMin);
      expect(l.reload).toBeLessThanOrEqual(1);
      const lifted = liftSpec(MODEL.spec(r.id), l);
      for (const f of ['splash', 'landSplash', 'bomblet', 'bowl', 'puddleR', 'catchPx'] as const)
        expect(lifted[f] ?? 0, `${r.id} ${f}`).toBeLessThanOrEqual(
          Math.max(FLOOR.radiusCapPx, MODEL.spec(r.id)[f] ?? 0),
        );
    }
    // A wider splash leaves a launcher with no radius alone; more of nothing is nothing.
    const bouncer = MODEL.spec('splashjr');
    expect(withSplash(bouncer, 1.5)).toEqual(bouncer);
    const wide = MODEL.spec('hydro_blaster');
    expect(withMore(wide, 2)).toEqual(wide);
    expect(withMore(bouncer, 2).bounces).toBe(bouncer.bounces + 2);
  });

  it('makes the Macaron Blaster the best on the ladder by the model', () => {
    const last = rows[rows.length - 1];
    expect(last?.id).toBe('macaron_blaster');
    const best = Math.max(...rows.slice(0, -1).map((r) => r.after));
    expect(last?.after ?? 0).toBeGreaterThanOrEqual(best);
  });

  it('never leaves a launcher weaker with the arm on than with it off', () => {
    for (const r of rows) expect(r.after, r.id).toBeGreaterThanOrEqual(MODEL.armOff(r.id) - 1e-9);
  });

  it('is what the game throws with the arm on, and nothing of it with the arm off', () => {
    for (const r of rows) {
      const on = launcherFor(facts(r.id), true);
      const off = launcherFor(facts(r.id), false);
      expect(pps(on, r.id), r.id).toBeCloseTo(r.after, 9);
      expect(off.reloadMul, r.id).toBeUndefined();
      expect(off.pay, r.id).toBeUndefined();
      expect(LADDER_FLOOR[r.id] ?? null, r.id).toEqual(r.lift);
    }
  });

  it('shortens the automatic beat with a launcher’s reload', () => {
    const id = rows.find((r) => (r.lift?.reload ?? 1) < 1)?.id;
    if (!id) return;
    const on = launcherFor(facts(id), true);
    const plain = { id: on.id, burst: on.burst, burstGapMs: on.burstGapMs };
    expect(autoCadenceMs(on)).toBeLessThan(autoCadenceMs(plain));
  });
});
