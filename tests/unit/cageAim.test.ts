import { describe, expect, it } from 'vitest';

import type { FireHost } from '../../src/scenes/carnival/controls/fire.types';
import { cageEntry, cagePreview } from '../../src/scenes/carnival/controls/cagePreview';
import { lockTargetOf } from '../../src/scenes/carnival/controls/lock/lockRules';
import { planShot } from '../../src/scenes/carnival/controls/shotPlan';
import { ARCHETYPES } from '../../src/scenes/carnival/launchers/launcher.data';
import { planLaunch } from '../../src/scenes/carnival/launchers/planLaunch';
import { CAGE_HIT_ID } from '../../src/scenes/carnival/HittableBuilder';

const muzzle = { x: 360, y: 1100 };
const cage = { x: 360, y: 230, r: 160 };

function host(): FireHost {
  return {
    hittables: () => [
      { x: cage.x, y: cage.y, r: cage.r, id: CAGE_HIT_ID, kind: 'cage', ref: null },
    ],
    onHit: () => undefined,
    muzzle: () => muzzle,
    assistTargets: () => [],
    cageTarget: () => ({ ...cage, reach: 140, final: true }),
    runMs: () => 100000,
    chain: () => 0,
    tier: () => 0,
    beforeFirstShot: () => undefined,
    onShot: () => undefined,
  };
}

describe('the cage as a shot target', () => {
  it('the preview runs to the cage middle and the cage wears the brackets', () => {
    const p = cagePreview(muzzle, cage);
    expect(p.end).toEqual({ x: 360, y: 230 });
    const t = lockTargetOf(cageEntry(cage));
    expect(t.id).toBe(CAGE_HIT_ID);
    expect(t.half).toBeGreaterThan(100);
  });

  it('a shot near the cage ends on its middle even at a short pull', () => {
    for (const power of [0.2, 0.6, 1]) {
      const plan = planShot(host(), 5, -Math.PI / 2 + 0.1, false, power);
      expect(plan.cageOnly).toBe(true);
      expect(plan.preview.end).toEqual({ x: 360, y: 230 });
      expect(plan.point.y).toBeCloseTo(230, 3);
      expect(plan.lock?.id).toBe(CAGE_HIT_ID);
    }
  });

  it('every launcher archetype lands on the cage middle', () => {
    for (const spec of Object.values(ARCHETYPES)) {
      const lp = planLaunch(host(), 5, -Math.PI / 2, false, 0.5, { ...spec, stage: 0, gunId: 'x' });
      expect(lp.plan.cageOnly).toBe(true);
      expect(lp.point.x).toBeCloseTo(360, 3);
      expect(lp.point.y).toBeCloseTo(230, 3);
      if (spec.fan === 1) expect(lp.end).toEqual({ x: 360, y: 230 });
      expect(lp.locks[0]?.id).toBe(CAGE_HIT_ID);
    }
  });
});
