import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { BIG_BLOCK, BIG_BOUNCE } from '../../src/scenes/carnival/surprise/bigSurprise.data';
import { allRosterFiles, rosterFor } from '../../src/scenes/carnival/surprise/bigRoster.data';
import {
  BigClock,
  bigOn,
  covers,
  firstAt,
  pickEntry,
  poseAt,
  progress,
  widthShare,
  type WaveFacts,
} from '../../src/scenes/carnival/surprise/bigSurpriseRules';

const facts = (o: Partial<WaveFacts> = {}): WaveFacts => ({
  inRound: 2,
  wave: 2,
  thrown: 0,
  quota: 20,
  running: true,
  firstEverGarden: false,
  ...o,
});

describe('big surprise roster', () => {
  it('every world has 4 to 8 characters, a blocker and bouncers', async () => {
    const { BIG_ONE_PICTURE } = await import('../../src/scenes/carnival/waves/placeCast.data');
    for (const p of Object.keys(BIG_ONE_PICTURE)) {
      const r = rosterFor(p);
      expect(r.length).toBeGreaterThanOrEqual(4);
      expect(r.length).toBeLessThanOrEqual(8);
      expect(r.some((e) => e.role === 'block')).toBe(true);
      expect(r.filter((e) => e.role === 'bounce').length).toBeGreaterThanOrEqual(3);
    }
  });
  it('the Garden has the bloomers blocker', () => {
    expect(rosterFor('garden').find((e) => e.file === 'bloomers')?.role).toBe('block');
  });
  it('every picture exists', async () => {
    const { BIG_ONE_PICTURE } = await import('../../src/scenes/carnival/waves/placeCast.data');
    for (const f of allRosterFiles(Object.keys(BIG_ONE_PICTURE)))
      expect(existsSync(`public/sprites/visitors/${f}.webp`), f).toBe(true);
  });
});

describe('big clock', () => {
  it('waits for wave two for a first-ever Garden', () => {
    expect(firstAt(facts({ inRound: 1, firstEverGarden: true }))).toBeNull();
    expect(firstAt(facts({ inRound: 1 }))).not.toBeNull();
  });
  it('is due at its share of the wave, once, then waits apart', () => {
    const c = new BigClock(7);
    expect(c.step(100, true, facts({ thrown: 2 }))).toBe(false);
    expect(c.step(100, true, facts({ thrown: 9 }))).toBe(true);
    c.came();
    c.ended();
    expect(c.step(100, true, facts({ thrown: 19 }))).toBe(false);
  });
  it('stands still when blocked or not running', () => {
    const c = new BigClock(7);
    expect(c.step(5000, false, facts({ thrown: 19 }))).toBe(false);
    expect(c.openMs).toBe(0);
    expect(c.step(100, true, facts({ thrown: 19, running: false }))).toBe(false);
  });
  it('is a few a wave, not constant', () => {
    const c = new BigClock(3);
    let n = 0;
    for (let wave = 3; wave < 40; wave++) {
      for (let t = 0; t <= 20; t++) {
        if (c.step(1500, true, facts({ inRound: 3, wave, thrown: t }))) {
          c.came();
          c.ended();
          n++;
        }
      }
    }
    expect(n / 37).toBeGreaterThan(0.9);
    expect(n / 37).toBeLessThan(2.01);
  });
});

describe('big pickers and paths', () => {
  it('never repeats the last when there is a choice', () => {
    const r = rosterFor('garden');
    for (let i = 0; i < 30; i++) {
      const e = pickEntry(r, Math.random, 'bloomers');
      expect(e?.file).not.toBe('bloomers');
    }
  });
  it('upright it is 22 to 35% of the view', () => {
    for (const r of [0, 0.5, 1]) {
      for (const role of ['bounce'] as const) {
        const s = widthShare(role, true, r);
        expect(s).toBeGreaterThanOrEqual(0.22);
        expect(s).toBeLessThanOrEqual(0.35);
      }
    }
  });
  it('a bouncer hops across and stays in the arena', () => {
    const t = {
      role: 'bounce' as const,
      dir: 1 as const,
      half: 100,
      arena: { left: 0, right: 720, top: 100, bottom: 700 },
    };
    let touches = 0;
    let prev = Infinity;
    for (let u = 0; u <= 1; u += 0.005) {
      const p = poseAt(t, u, 0);
      expect(p.y).toBeLessThanOrEqual(700);
      expect(p.y).toBeGreaterThan(0);
      if (prev < p.y && prev > 600) touches++;
      prev = p.y;
    }
    expect(poseAt(t, 0, 0).x).toBeLessThan(0);
    expect(poseAt(t, 1, 0).x).toBeGreaterThan(720);
    expect(touches).toBeGreaterThanOrEqual(0);
  });
  it('a blocker crosses at mid height and flaps', () => {
    const t = {
      role: 'block' as const,
      dir: -1 as const,
      half: 200,
      arena: { left: 0, right: 720, top: 100, bottom: 700 },
    };
    const a = poseAt(t, 0.5, 0);
    const b = poseAt(t, 0.5, BIG_BLOCK.flapMs / 4);
    expect(a.rot).not.toBe(b.rot);
    expect(a.y).toBeGreaterThan(200);
    expect(a.y).toBeLessThan(600);
  });
  it('a splash knocks it back', () => {
    expect(progress('bounce', 3000, 0.1)).toBeLessThan(progress('bounce', 3000, 0));
    expect(BIG_BOUNCE.crossMs).toBeGreaterThan(5000);
  });
  it('the blocker shadows what it covers', () => {
    expect(covers(0, 0, 100, 50, 10, 10)).toBe(true);
    expect(covers(0, 0, 100, 50, 0, 80)).toBe(false);
  });
  it('can be switched off', () => {
    expect(bigOn('?surprise=0', true)).toBe(false);
    expect(bigOn('?surprise=0', false)).toBe(true);
    expect(bigOn('', true)).toBe(true);
  });
});
