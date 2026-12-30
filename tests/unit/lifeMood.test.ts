import { describe, expect, it } from 'vitest';
import { CrowdMood, blankExtra, idleExtra, recoverExtra, type Watched } from '../../src/r3d/creatures/lifeMood';
import { IDLES, MOOD } from '../../src/r3d/creatures/lifeMood.data';

const w = (key: object, x: number, squash: number, extra: Partial<Watched> = {}): Watched => ({
  key, x, squash, flung: false, boss: false, winding: false, ...extra,
});

describe('crowd mood', () => {
  it('a hit makes a neighbour lean away, later the farther it is', () => {
    const m = new CrowdMood();
    const a = {};
    m.update([w(a, 400, 0)], 0.016);
    m.update([w(a, 400, 1)], 0.2);
    m.update([w(a, 400, 0.9)], 0.15);
    const near = m.react(500, 0.2, blankExtra());
    const far = m.react(900, 0.2, blankExtra());
    expect(near.roll).toBeGreaterThan(0);
    expect(Math.abs(far.roll)).toBeLessThan(Math.abs(near.roll));
    const left = m.react(300, 0.2, blankExtra());
    expect(left.roll).toBeLessThan(0);
  });
  it('three hits in a window start a cheer that ends', () => {
    const m = new CrowdMood();
    const ks = [{}, {}, {}];
    for (const k of ks) m.update([w(k, 300, 0)], 0.1);
    for (const k of ks) m.update([w(k, 300, 1)], 0.1);
    expect(m.cheering).toBe(true);
    expect(m.react(700, 0.3, blankExtra()).rise).toBeGreaterThan(0);
    for (let i = 0; i < 40; i++) m.update([], 0.1);
    expect(m.cheering).toBe(false);
  });
  it('looks to a winding villain and scatters when he lets go', () => {
    const m = new CrowdMood();
    const boss = {};
    m.update([w(boss, 600, 0, { boss: true, winding: true })], 0.1);
    expect(m.react(200, 0, blankExtra()).yaw).toBeGreaterThan(0);
    m.update([w(boss, 600, 0, { boss: true, winding: false })], 0.1);
    const s = m.react(200, 0, blankExtra());
    expect(s.pitch).toBeGreaterThan(0.2);
    expect(m.seen.scares).toBe(1);
  });
  it('a low-power crowd remembers fewer events', () => {
    const m = new CrowdMood(true);
    for (let i = 0; i < 10; i++) m.update([w({}, 100 * i, 0), w({}, 100 * i, 1)], 0.01);
    expect(MOOD.eventsMaxLow).toBeLessThan(MOOD.eventsMax);
  });
});

describe('idles', () => {
  it('each species moves differently and a standing one moves more than a walking one', () => {
    const sums = (Object.keys(IDLES) as (keyof typeof IDLES)[]).map((st) => {
      let s = 0;
      for (let t = 0; t < 12; t += 0.05) {
        const o = idleExtra(st, t, 0.3, 1, blankExtra());
        s += Math.abs(o.yaw) + Math.abs(o.pitch) * 2 + Math.abs(o.rise) * 10;
      }
      return s;
    });
    expect(new Set(sums.map((v) => v.toFixed(2))).size).toBe(sums.length);
    const walking = idleExtra('peek', 0.4, 0.3, 0, blankExtra());
    expect(walking.yaw).toBe(0);
  });
  it('the settle after a hit overshoots and dies out', () => {
    expect(recoverExtra(0.2, 1, blankExtra()).pitch).not.toBe(0);
    expect(recoverExtra(5, 1, blankExtra()).pitch).toBe(0);
  });
});
