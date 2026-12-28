import { describe, expect, it, vi } from 'vitest';

// The heat at the screen's edges and the wind-up's sound need a scene and an audio context: not here.
vi.mock('../../src/scenes/carnival/bosses/BossHeat', () => ({ heatUp: () => undefined }));
vi.mock('../../src/scenes/carnival/ammo/ammoSound', () => ({ playRecipe: () => undefined }));
// The lunge and the fast shot draw pictures; this test drives only the plain bomb rhythm.
vi.mock('../../src/scenes/carnival/bigattack/BigAttacks', () => ({
  BigAttacks: class {
    busy = false;
    due(): null {
      return null;
    }
    update(): null {
      return null;
    }
    counter(): number {
      return 0;
    }
    cancel(): void {
      this.busy = false;
    }
  },
}));

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { ammoFor } from '../../src/scenes/carnival/ammo/bossAmmo.data';
import type { FlightSpec } from '../../src/scenes/carnival/ammo/ammo.types';
import { BOSS_INTRO_MS } from '../../src/scenes/carnival/boss.data';
import { BossAttacks } from '../../src/scenes/carnival/BossAttacks';
import type { BossHost } from '../../src/scenes/carnival/bossHost.types';
import type { BossMissiles } from '../../src/scenes/carnival/BossMissiles';
import type { MissileLaunch } from '../../src/scenes/carnival/bossRules';
import { bossRowForPlace } from '../../src/scenes/carnival/bosses/placeBossRules';
import type { BossMoves } from '../../src/scenes/carnival/bosses/moves/BossMoves';
import type { CarnivalTarget } from '../../src/scenes/carnival/CarnivalTarget';
import { BOSS_GRACE } from '../../src/scenes/carnival/jeopardy/jeopardy.data';
import type { Jeopardy } from '../../src/scenes/carnival/jeopardy/Jeopardy';
import {
  aimAllowed,
  aimedFor,
  attackPace,
  planBombs,
  tierFor,
  worldNumber,
} from '../../src/scenes/carnival/jeopardy/jeopardyRules';
import { setActiveJeopardy } from '../../src/scenes/carnival/jeopardy/jeopardyRuntime';
import { playBottom } from '../../src/scenes/carnival/playArea';
import { view } from '../../src/utils/view';

/** The fight starts when the boss has landed; the QA counted from his arrival. */
const CALM_FROM_ARRIVAL_MS = 8000;
const FIGHT_FIRST_ATTACK_MS = 1200;
const FRAME_MS = 1000 / 60;

function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

interface Throw {
  /** Fight time it left, ms. */
  at: number;
  flight: FlightSpec;
  /** The attack's wind-up it came from, ms. */
  tellMs: number;
}

/** Drives the real attack rhythm of a place's boss against a player who does nothing, with hearts on. */
function fight(
  placeId: string,
  phaseIdx: number,
  fromMs: number,
  untilMs: number,
  seed = 7,
): Throw[] {
  const world = worldNumber(placeId);
  const rng = seeded(seed);
  const jeop = {
    plan: (raw: MissileLaunch[], phase: number, x: number, maxAimed?: number) =>
      planBombs(raw, {
        tier: tierFor(world, false),
        phase,
        grannyX: x,
        landY: view.bottom - 50,
        lineY: playBottom(),
        rng,
        maxAimed,
      }),
    aimedIn: (phase: number) => aimedFor(tierFor(world, false), phase),
    grannyX: () => view.centreX,
  };
  setActiveJeopardy(jeop as unknown as Jeopardy);
  const throws: Throw[] = [];
  let now = 0;
  let tellMs = 0;
  const pool = {
    def: ammoFor(placeId),
    launch: (flight: FlightSpec) => throws.push({ at: now, flight, tellMs }),
  };
  const moves = {
    reset: () => undefined,
    windup: () => undefined,
    strike: () => undefined,
    handAt: () => ({ x: view.centreX, y: 250 }),
  };
  const host = {
    scene: {},
    rng,
    bounds: () => ({
      left: view.left,
      right: view.right,
      top: view.top + 96,
      bottom: playBottom(),
    }),
    aimPoint: () => ({ x: view.centreX, y: 420 }),
  };
  const target = { x: view.centreX, y: 250, tell: false };
  const atk = new BossAttacks(
    host as unknown as BossHost,
    pool as unknown as BossMissiles,
    target as unknown as CarnivalTarget,
    moves as unknown as BossMoves,
    world,
  );
  const phase = bossRowForPlace(placeId).phases[phaseIdx];
  if (!phase) throw new Error('no phase');
  atk.reset(fromMs);
  for (now = Math.max(0, fromMs - 1000); now <= untilMs; now += FRAME_MS) {
    atk.update(phase, phaseIdx, now, FRAME_MS / 1000);
    if (atk.tell > 0) tellMs = atk.tellMs;
  }
  setActiveJeopardy(null);
  return throws;
}

/** When a thrown thing reaches Granny's hands (aimed) or the floor, fight ms. */
const landsAt = (t: Throw): number => t.at + (t.flight.warnS + t.flight.diveS) * 1000;

describe('the opening of a boss fight is safe', () => {
  it('aims nothing at Granny before the fight has run its grace', () => {
    expect(aimAllowed(0)).toBe(false);
    expect(aimAllowed(BOSS_GRACE.aimFromMs - 1)).toBe(false);
    expect(aimAllowed(BOSS_GRACE.aimFromMs)).toBe(true);
  });
  it('can cap how many bombs are aimed, down to none', () => {
    const raw: MissileLaunch[] = [0, 1, 2].map((i) => ({
      x: 600 + i * 40,
      y: 200,
      vx: 0,
      vy: 300,
      delayS: 0,
    }));
    const spec = {
      tier: tierFor(25, false),
      phase: 2,
      grannyX: 640,
      landY: 670,
      lineY: 490,
      rng: seeded(3),
    };
    expect(planBombs(raw, spec).filter((l) => l.aimed)).toHaveLength(2);
    expect(planBombs(raw, { ...spec, maxAimed: 0 }).some((l) => l.aimed)).toBe(false);
    expect(planBombs(raw, { ...spec, maxAimed: 1 }).filter((l) => l.aimed)).toHaveLength(1);
    // Wide bombs keep clear of her.
    for (const l of planBombs(raw, { ...spec, maxAimed: 0 }))
      expect(Math.abs(l.x + l.vx * ((670 - l.y) / l.vy) - 640)).toBeGreaterThan(150);
  });
  it('lets an idle player keep every heart for 8 s after the boss arrives, in all 25 worlds', () => {
    for (const p of MAP_PLACES) {
      for (const seed of [1, 7, 42]) {
        const throws = fight(p.id, 0, FIGHT_FIRST_ATTACK_MS, 14000, seed);
        expect(throws.length, p.id).toBeGreaterThan(0);
        // His first throw comes inside the opening and all of it falls wide.
        expect(throws[0]?.flight.aimed, p.id).toBe(false);
        for (const t of throws.filter((q) => q.flight.aimed))
          expect(BOSS_INTRO_MS + landsAt(t), `${p.id} seed ${seed}`).toBeGreaterThanOrEqual(
            CALM_FROM_ARRIVAL_MS,
          );
      }
    }
  });
  it('still throws at her after the opening (from the second world; the garden waits for phase two)', () => {
    for (const p of MAP_PLACES) {
      const aimed = fight(p.id, 0, FIGHT_FIRST_ATTACK_MS, 14000).filter((t) => t.flight.aimed);
      if (worldNumber(p.id) === 1) expect(aimed, p.id).toHaveLength(0);
      else expect(aimed.length, p.id).toBeGreaterThan(0);
    }
  });
});

describe('the first throw that can hurt, in the first worlds, is slow', () => {
  it('winds up longer and gives a long warning in worlds 1 to 3 only', () => {
    expect(attackPace(1, 800, true)).toEqual({
      tellMs: BOSS_GRACE.slowTellMs,
      warnS: BOSS_GRACE.slowWarnS,
    });
    expect(attackPace(3, 800, true).warnS).toBe(BOSS_GRACE.slowWarnS);
    expect(attackPace(4, 800, true)).toEqual({ tellMs: 800, warnS: 0 });
    expect(attackPace(2, 800, false)).toEqual({ tellMs: 800, warnS: 0 });
    // A wind-up already longer is never shortened.
    expect(attackPace(2, 2000, true).tellMs).toBe(2000);
  });
  it('slows the first aimed throw of the kitchen and the workshop, and only the first', () => {
    for (const id of ['kitchen', 'workshop']) {
      const aimed = fight(id, 0, FIGHT_FIRST_ATTACK_MS, 20000).filter((t) => t.flight.aimed);
      expect(aimed.length, id).toBeGreaterThan(1);
      const [first, ...rest] = aimed;
      expect(first?.flight.warnS, id).toBeGreaterThanOrEqual(BOSS_GRACE.slowWarnS);
      expect(first?.tellMs, id).toBeGreaterThanOrEqual(BOSS_GRACE.slowTellMs);
      for (const t of rest) expect(t.tellMs, id).toBeLessThan(BOSS_GRACE.slowTellMs);
    }
  });
  it('aims at Granny in the garden only from his second phase (nothing in his first)', () => {
    // Before GARDEN BALANCE 2026-12-29 nothing was aimed in any phase.
    expect(fight('garden', 0, 15000, 26000).filter((t) => t.flight.aimed)).toHaveLength(0);
    for (const phase of [1, 2])
      expect(
        fight('garden', phase, 15000, 26000).filter((t) => t.flight.aimed).length,
      ).toBeGreaterThan(0);
  });
  it('leaves later worlds at their own tier', () => {
    const aimed = fight('stadium', 0, FIGHT_FIRST_ATTACK_MS, 20000).filter((t) => t.flight.aimed);
    expect(aimed[0]?.tellMs).toBeLessThan(BOSS_GRACE.slowTellMs);
  });
});
