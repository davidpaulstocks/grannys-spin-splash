import { describe, expect, it } from 'vitest';

import { ENGINE_RELEASE } from '../../src/scenes/carnival/launchers/engineMotion.data';
import type { EngineId } from '../../src/scenes/carnival/launchers/catalog.types';
import { engineCharge, engineRelease } from '../../src/scenes/carnival/rig/engineMotionRules';
import { releaseKick } from '../../src/scenes/carnival/rig/slingFeelRules';

const ENGINES: readonly EngineId[] = [
  'sling',
  'wrist',
  'crossbow',
  'spring',
  'pump',
  'ballista',
  'catapult',
  'cannon',
  'trebuchet',
  'colossus',
];
/** The pose every `step` ms over `ms`. */
const path = (e: EngineId, ms = 700, step = 10) =>
  Array.from({ length: ms / step + 1 }, (_, i) => engineRelease(e, i * step, 1, 0));

describe('how each engine lets go', () => {
  it('the sling exactly as today', () => {
    for (const ms of [0, 30, 90, 200])
      expect(engineRelease('sling', ms, 0.7, 25)).toEqual(releaseKick(ms, 0.7, 25));
  });

  it("every other engine lets the pull's draw-back go at once and settles in under a second", () => {
    for (const e of ENGINES.filter((x) => x !== 'sling')) {
      expect(engineRelease(e, 0, 1, 30)?.backPx ?? 0, e).toBeGreaterThan(25);
      expect(engineRelease(e, 1000, 1, 30), e).toBeNull();
    }
  });

  it('a crossbow and a pump kick flat back; a catapult jumps forward; nothing lunges past rest', () => {
    for (const e of ['crossbow', 'pump'] as const) {
      const backs = path(e).map((p) => p?.backPx ?? 0);
      expect(Math.min(...backs), e).toBeGreaterThanOrEqual(0);
      const m = ENGINE_RELEASE[e];
      expect(Math.max(...backs), e).toBeCloseTo(m.kind === 'recoil' ? m.px : 0, 0);
    }
    const jump = path('catapult').map((p) => p?.backPx ?? 0);
    expect(Math.min(...jump)).toBeCloseTo(-20, 0);
    expect(Math.max(...jump)).toBeLessThanOrEqual(0);
  });

  it('a wrist snaps twice, 30 ms apart, and lunges further than a sling', () => {
    const wrist = Math.min(...path('wrist').map((p) => p?.backPx ?? 0));
    const sling = Math.min(...path('sling').map((p) => p?.backPx ?? 0));
    expect(wrist).toBeLessThan(sling);
    expect(engineRelease('wrist', 31, 1, 0)?.backPx).not.toBeCloseTo(
      releaseKick(31, 1.25, 0)?.backPx ?? 0,
    );
  });

  it('a spring wobbles three times and dies', () => {
    const backs = path('spring', 540, 5).map((p) => p?.backPx ?? 0);
    let crossings = 0;
    for (let i = 1; i < backs.length; i++)
      if (Math.sign(backs[i] ?? 0) !== Math.sign(backs[i - 1] ?? 0) && backs[i] !== 0) crossings++;
    expect(crossings).toBeGreaterThanOrEqual(5);
    expect(Math.abs(backs[backs.length - 2] ?? 0)).toBeLessThan(2);
  });

  it('a ballista hops; a cannon rolls back 40 px and is home by 470 ms; the giants thud as the arm lands', () => {
    const hop = Math.max(...path('ballista').map((p) => p?.hopPx ?? 0));
    expect(hop).toBeCloseTo(10, 0);
    const roll = path('cannon').map((p) => p?.backPx ?? 0);
    expect(Math.max(...roll)).toBeCloseTo(40, 0);
    expect(engineRelease('cannon', 470, 1, 0)).toBeNull();
    expect(engineRelease('cannon', 300, 1, 0)?.backPx ?? 0).toBeGreaterThan(0);
    for (const e of ['trebuchet', 'colossus'] as const) {
      expect(engineRelease(e, 100, 1, 0)?.hopPx ?? 0, e).toBe(0);
      expect(engineRelease(e, 170, 1, 0)?.hopPx ?? 0, e).toBeLessThan(0);
    }
  });
});

describe('how each engine charges', () => {
  it('a spring and a pump tremble near full, a cannon lifts, a catapult leans back, the rest stay still', () => {
    const near = (e: EngineId) =>
      Math.max(...[0, 3, 7, 11, 14].map((t) => Math.abs(engineCharge(e, 0.95, t * 10).rot)));
    expect(near('spring')).toBeGreaterThan(0);
    expect(near('pump')).toBeGreaterThan(0);
    expect(near('sling')).toBe(0);
    expect(engineCharge('cannon', 1, 0).stretch).toBeGreaterThan(0);
    expect(engineCharge('catapult', 1, 0).back).toBeGreaterThan(0);
    expect(engineCharge('spring', 0, 50)).toEqual({ rot: 0, back: 0, stretch: 0 });
  });
});
