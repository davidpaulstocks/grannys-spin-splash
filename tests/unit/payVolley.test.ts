/**
 * The volley (the `pay` arm, docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 3.5): five balloons
 * (six, seven, nine by stage; a catalogue row's count wins) leave 70 ms apart and land in a row across
 * the aimed spot, 70 px apart; the preview's rings are where they land; each balloon goes to its own
 * ring; and a launcher never holds more balloons in flight than the bolt pool can take.
 */

import { describe, expect, it } from 'vitest';

import { BOLT_CAP } from '../../src/scenes/carnival/carnival.data';
import { launcherFor } from '../../src/scenes/carnival/launchers/launcherRules';
import { FLIGHT_BY_PAYLOAD } from '../../src/scenes/carnival/launchers/flight/flight.data';
import { CLUSTER, VOLLEY } from '../../src/scenes/carnival/launchers/payloads/payload.data';
import { countFor } from '../../src/scenes/carnival/launchers/payloads/payGrowth';
import { payPlan, type PlanParts } from '../../src/scenes/carnival/launchers/payloads/payPlan';
import {
  peakInFlight,
  releasePlan,
} from '../../src/scenes/carnival/launchers/payloads/releaseShots';
import {
  volleyDelays,
  volleyLandings,
  volleyRings,
} from '../../src/scenes/carnival/launchers/payloads/volley';
import { HOLD_THROW_MS } from '../../src/scenes/carnival/controls/mouseRules';
import { CLICK_MIN_GAP_MS } from '../../src/scenes/carnival/controls/autoFireRules';

const at = { x: 640, y: 300 };
const up = -Math.PI / 2;

function plan(over: Partial<PlanParts> = {}): PlanParts & { spread: readonly number[] } {
  return {
    plan: { angle: up, fixed: false, cageOnly: false, lock: null, entries: [] },
    point: at,
    rings: [],
    endRadius: 0,
    end: at,
    locks: [],
    spread: [0],
    ...over,
  };
}

describe('where a volley lands', () => {
  it('lands in a row square to the throw, centred on the aimed spot, 70 px apart, left to right', () => {
    const row = volleyLandings(at, up, 5);
    expect(row.map((p) => Math.round(p.x))).toEqual([500, 570, 640, 710, 780]);
    for (const p of row) expect(p.y).toBeCloseTo(300, 6);
    // Thrown up and to the right, the row still crosses the throw at the aimed spot.
    const a = -Math.PI / 4;
    const tilted = volleyLandings(at, a, 6);
    const pt = (i: number): { x: number; y: number } => tilted[i] ?? { x: NaN, y: NaN };
    const mid = { x: (pt(2).x + pt(3).x) / 2, y: (pt(2).y + pt(3).y) / 2 };
    expect(mid.x).toBeCloseTo(at.x, 6);
    expect(mid.y).toBeCloseTo(at.y, 6);
    for (let i = 1; i < tilted.length; i++) {
      const d = { x: pt(i).x - pt(i - 1).x, y: pt(i).y - pt(i - 1).y };
      expect(Math.hypot(d.x, d.y)).toBeCloseTo(VOLLEY.spacingPx, 6);
      // Square to the throw.
      expect(d.x * Math.cos(a) + d.y * Math.sin(a)).toBeCloseTo(0, 6);
    }
  });

  it('leaves 70 ms apart, like a drum roll', () => {
    expect(volleyDelays(5)).toEqual([0, 70, 140, 210, 280]);
  });

  it('rings every landing beside the reticle (an odd row has its middle on the reticle itself)', () => {
    expect(volleyRings(volleyLandings(at, up, 5), at)).toHaveLength(4);
    expect(volleyRings(volleyLandings(at, up, 6), at)).toHaveLength(6);
  });
});

describe('how many balloons', () => {
  it('throws five, six, seven, nine by stage, and the catalogue row’s count wins', () => {
    expect([0, 1, 2, 3].map((s) => countFor(VOLLEY.countByStage, s, undefined, 9))).toEqual([
      5, 6, 7, 9,
    ]);
    expect(countFor(VOLLEY.countByStage, 3, 7, 9)).toBe(7);
    // Rainbow Rocket stands at stage 3, where the rule would throw nine: its row says seven.
    expect(launcherFor({ id: 'rainbow_rocket', rarityRank: 6, powerRating: 1e7 }, true).count).toBe(
      7,
    );
    // Goal Getter is at stage 1 (six by the rule): its row says five.
    expect(launcherFor({ id: 'goal_getter', rarityRank: 2, powerRating: 3000 }, true).count).toBe(
      5,
    );
    expect(
      launcherFor({ id: 'macaron_blaster', rarityRank: 8, powerRating: 5e7 }, true).count,
    ).toBe(9);
  });
});

describe('the plan and the release agree', () => {
  const volley = launcherFor({ id: 'snowball_slinger', rarityRank: 1, powerRating: 900 }, true);

  it('gives every balloon its own ring, and the preview shows exactly those rings', () => {
    const lp = payPlan(plan(), volley, { x: 640, y: 900 });
    expect(lp.shots).toHaveLength(volley.count ?? 0);
    expect(lp.rings).toEqual(volleyRings(lp.shots ?? [], at));
    const shots = releasePlan({ ...lp, spread: [0] }, volley, 1, 1.2);
    expect(shots.map((s) => [s.x, s.y])).toEqual((lp.shots ?? []).map((p) => [p.x, p.y]));
    expect(shots.map((s) => s.delayMs)).toEqual(volleyDelays(volley.count ?? 0));
    for (const s of shots) {
      expect(s.spread).toEqual([0]);
      expect(s.volley).toBe(true);
    }
  });

  it('sends every balloon to the cage when the throw is pulled onto it (its one target)', () => {
    const lp = payPlan(plan({ plan: { ...plan().plan, cageOnly: true } }), volley, at);
    expect(lp.shots).toBeUndefined();
  });

  it('leaves today’s bursts exactly as they were', () => {
    const rapid = launcherFor({ id: 'bubble_blitz', rarityRank: 1, powerRating: 300 });
    const shots = releasePlan(plan(), rapid, 1, 1.3);
    expect(shots.map((s) => s.delayMs)).toEqual([0, 95, 190, 285].slice(0, rapid.burst));
    expect(shots.every((s) => s.sizeMul === 1 && !s.volley && s.x === at.x)).toBe(true);
    const bomb = launcherFor({ id: 'shark_soaker', rarityRank: 0, powerRating: 200 });
    expect(releasePlan(plan(), bomb, 1, 1.3)).toEqual([
      { x: 640, y: 300, delayMs: 0, spread: [0], sizeMul: 1.3, volley: false },
    ]);
  });
});

describe('the bolt pool (40) is never exhausted', () => {
  const nine = launcherFor({ id: 'macaron_blaster', rarityRank: 8, powerRating: 5e7 }, true);
  const lp = payPlan(plan(), nine, { x: 640, y: 900 });
  const shots = releasePlan({ ...lp, spread: [0] }, nine, 1, 1);
  // The longest a volley balloon is in flight: its time over any throw on the field.
  const flight = FLIGHT_BY_PAYLOAD.volley.ms;

  it('holds a whole volley of nine in flight with room to spare', () => {
    expect(shots).toHaveLength(VOLLEY.maxCount);
    expect(peakInFlight(shots, 10_000, 1, flight)).toBeLessThanOrEqual(VOLLEY.maxCount);
  });

  it('stays under the pool however fast the presses come: a press ends the balloons still waiting', () => {
    for (const gap of [CLICK_MIN_GAP_MS, HOLD_THROW_MS, 60, 30, 16]) {
      const peak = peakInFlight(shots, gap, 60, flight);
      expect(peak, `presses ${gap} ms apart`).toBeLessThan(BOLT_CAP);
      // Even at a press a frame, never more than one volley's balloons and one a press.
      expect(peak).toBeLessThanOrEqual(VOLLEY.maxCount + Math.ceil(flight / gap));
    }
  });

  it('never takes a bolt for a cluster’s bomblets (they are its own pool)', () => {
    // A volley of nine at a press a frame plus a cluster's ten bomblets: the bolts are the volley's alone.
    expect(peakInFlight(shots, 120, 60, flight) + 1).toBeLessThan(BOLT_CAP);
    expect(CLUSTER.pool).toBeGreaterThanOrEqual(2 * CLUSTER.maxCount);
  });
});
