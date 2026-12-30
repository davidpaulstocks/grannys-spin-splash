import { describe, expect, it } from 'vitest';

import { LATER_WORLDS } from '../../src/entities/world/laterWorlds.data';
import { WORLD_DEFS } from '../../src/entities/world/world.data';
import { stageFor } from '../../src/r3d/diorama/dioramaRules';
import { DRIFT, ENV_BITS, LANDMARK, LOW_SHARE, WEATHER, envOn } from '../../src/r3d/look/life/env/env.data';
import { bitsDue, landmarkSpot, sideOf, splitIndex } from '../../src/r3d/look/life/env/envRules';
import { LANDMARKS } from '../../src/r3d/look/life/env/landmark.data';
import { KITS1 } from '../../src/r3d/look/life/env/landmarkKits1';
import { KITS2 } from '../../src/r3d/look/life/env/landmarkKits2';
import { tone } from '../../src/r3d/look/life/env/landmarkPaint';
import { SPINS } from '../../src/r3d/look/life/env/landmarkSpin';
import { BITS } from '../../src/r3d/look/life/life.data';

const PLACES = [...new Set([...WORLD_DEFS.map((w) => w.id as string), ...LATER_WORLDS.map((w) => w.id as string)])];

describe('scenery life switches', () => {
  it('is on by default and off with ?v5env=0 in a test-link build only', () => {
    expect(envOn('', true, true)).toBe(true);
    expect(envOn('?v5env=0', true, true)).toBe(false);
    expect(envOn('?v5env=0', false, true)).toBe(true);
    expect(envOn('', true, false)).toBe(false);
  });
  it('keeps its own pool small and cheaper on a slow phone', () => {
    expect(ENV_BITS).toBeLessThan(BITS.max);
    expect(Math.round(ENV_BITS * LOW_SHARE)).toBeLessThan(ENV_BITS);
  });
});

describe('data covers the 25 places', () => {
  it('has weather for every place and rows only for real places', () => {
    expect(PLACES).toHaveLength(25);
    for (const p of PLACES) expect(WEATHER[p], p).toBeDefined();
    for (const t of [WEATHER, DRIFT, LANDMARKS]) for (const k of Object.keys(t)) expect(PLACES).toContain(k);
  });
  it('has a drawn kit for every landmark, a different one each, on the side and near the middle', () => {
    const kits = { ...KITS1, ...KITS2 };
    const seen = new Set<string>();
    for (const [p, row] of Object.entries(LANDMARKS)) {
      expect(kits[row.kit], p).toBeTypeOf('function');
      expect(seen.has(row.kit), p).toBe(false);
      seen.add(row.kit);
      expect(Math.abs(row.nx)).toBeGreaterThanOrEqual(LANDMARK.minNx);
      expect(row.w).toBeLessThan(0.5);
    }
    for (const k of Object.keys(SPINS)) expect(kits[k]).toBeTypeOf('function');
  });
  it('keeps every weather bit small and behind the play plane', () => {
    for (const [p, w] of Object.entries(WEATHER)) {
      expect(w.size[1], p).toBeLessThanOrEqual(22);
      expect(w.z[1], p).toBeLessThan(0);
      expect(w.rate, p).toBeGreaterThan(0);
    }
  });
});

describe('landmark rules', () => {
  it('keeps the side and holds the distance from the middle between its limits', () => {
    expect(sideOf(-0.1)).toBe(-LANDMARK.minNx);
    expect(sideOf(0.2)).toBe(LANDMARK.minNx);
    expect(sideOf(-3)).toBe(-LANDMARK.maxNx);
    expect(sideOf(0.6)).toBe(0.6);
  });
  it('shows the share of the view it asks for, and stands on the floor', () => {
    const s = stageFor(1280, 720, 1000, 0);
    const k = 1 / (1 + 1.85);
    const a = landmarkSpot(s, 0.6, 0.3, k, -1.85);
    expect(a.w * k).toBeCloseTo(0.3 * 1280, 3);
    expect(a.y - a.h / 2).toBeLessThan(s.floorY + 1);
    expect(a.h / a.w).toBeCloseTo(LANDMARK.px.h / LANDMARK.px.w, 5);
  });
});

describe('weather bits', () => {
  it('carries the remainder and makes fewer on a slow phone', () => {
    let carry = 0;
    let n = 0;
    for (let i = 0; i < 60; i++) {
      const r = bitsDue({ rate: 3 }, 1 / 60, carry, false);
      carry = r.carry;
      n += r.n;
    }
    expect(n).toBe(3);
    expect(bitsDue({ rate: 10 }, 1, 0, true).n).toBe(Math.floor(10 * LOW_SHARE));
  });
});

describe('stage split', () => {
  it('splits at the first non-flat triangle nearer than the landmark, skipping the lawn', () => {
    // tri 0: far sky; tri 1: flat lawn strip nearer than the landmark; tri 2: a prop nearer than the landmark.
    const pos = [
      0, 0, -2200, 1, 0, -2200, 0, 1, -2200,
      0, -136, -500, 1, -136, -500, 0, -136, -400,
      0, 0, -900, 1, 0, -900, 0, 50, -900,
    ];
    const idx = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    expect(splitIndex(pos, idx, -136, 1000, -0.95)).toBe(6);
    expect(splitIndex(pos, idx, -136, 1000, -1.85)).toBe(6);
    expect(splitIndex(pos, idx, -136, 1000, -0.3)).toBe(9);
  });
});

describe('tone', () => {
  it('scales a colour and clamps', () => {
    expect(tone('#808080', 0.5)).toBe('rgb(64,64,64)');
    expect(tone('#ffffff', 2)).toBe('rgb(255,255,255)');
  });
});
