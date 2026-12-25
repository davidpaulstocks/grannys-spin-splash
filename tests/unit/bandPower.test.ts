import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { reachOf } from '../../src/scenes/carnival/chain/chainRules';
import { scaledPay } from '../../src/scenes/carnival/hitpay/hitPayRules';
import { BAND_INSTRUMENT } from '../../src/scenes/carnival/band/band.data';
import {
  FAMILY_OF,
  HELPER,
  LINEUP_SIZE,
  PERK,
  TOSS_NOTE,
} from '../../src/scenes/carnival/bandpower/bandpower.data';
import {
  familyOf,
  lineupOf,
  perksFor,
  regenStep,
  stageOf,
  toggleLineup,
} from '../../src/scenes/carnival/bandpower/bandPowerRules';
import {
  HelperClock,
  maxThrows,
  pickTarget,
  type Pick,
} from '../../src/scenes/carnival/bandpower/helperRules';
import { setBandPerks } from '../../src/scenes/carnival/bandpower/perkState';
import { stageSpots } from '../../src/scenes/carnival/bandpower/stageLayout';

const BOX = [0, 0, 1000, 1000] as const;
const mk = (id: number, o: Partial<Pick> = {}): Pick => ({
  id,
  x: 500,
  y: 500,
  hp: 1,
  isBoss: false,
  shield: 0,
  kind: 'plain',
  live: true,
  leaving: false,
  ...o,
});

describe('families', () => {
  it('every singer has an instrument with a family and a toss note', () => {
    for (const p of MAP_PLACES) {
      const icon = BAND_INSTRUMENT[p.id] ?? 'drum_kit';
      expect(BAND_INSTRUMENT[p.id], p.id).toBeTruthy();
      expect(FAMILY_OF[icon], p.id).toBeTruthy();
      expect(TOSS_NOTE[icon], p.id).toBeTruthy();
    }
  });
  it('the first five places give one of each family', () => {
    const five = MAP_PLACES.slice(0, 5).map((p) => familyOf(p.id));
    expect(new Set(five).size).toBe(5);
  });
});

describe('line-up', () => {
  const freed = { garden: 3, kitchen: 1, workshop: 2, toyshop: 3, funfair: 1 };
  it('defaults to the three most recently freed, newest first', () => {
    expect(lineupOf({ carnivalFreed: freed })).toEqual(['funfair', 'toyshop', 'workshop']);
  });
  it('keeps a saved line-up, dropping unfreed singers and repeats', () => {
    expect(
      lineupOf({ carnivalFreed: freed, carnivalLineup: ['garden', 'disco', 'garden'] }),
    ).toEqual(['garden']);
    expect(lineupOf({ carnivalFreed: freed, carnivalLineup: [] })).toEqual([]);
  });
  it('a tap toggles; a fourth pushes out the one in longest', () => {
    expect(toggleLineup(['a', 'b'], 'a')).toEqual(['b']);
    expect(toggleLineup(['a', 'b'], 'c')).toEqual(['a', 'b', 'c']);
    expect(toggleLineup(['a', 'b', 'c'], 'd')).toEqual(['b', 'c', 'd']);
  });
  it('the place own singer is not on its stage', () => {
    expect(stageOf(['garden', 'kitchen'], 'garden', LINEUP_SIZE)).toEqual(['kitchen']);
  });
});

describe('perks', () => {
  it('each family once, modest numbers', () => {
    const p = perksFor(['funfair', 'office', 'kitchen']); // cymbal, marimba (both percussion), sax (brass)
    expect([...p.families].sort()).toEqual(['brass', 'percussion']);
    expect(p.reachMul).toBeCloseTo(1 + PERK.chainReach);
    expect(p.shieldOpenMs).toBe(PERK.shieldOpenMs);
    expect(p.slowMoMul).toBe(1);
    expect(p.payMul).toBe(1);
    expect(p.regenMs).toBe(0);
    const all = perksFor(MAP_PLACES.slice(0, 5).map((x) => x.id));
    expect(all.payMul).toBeCloseTo(1.15);
    expect(all.slowMoMul).toBeCloseTo(1.5);
    expect(all.regenMs).toBe(25_000);
  });
  it('the perks reach the rules they change, and leave them plain when cleared', () => {
    const plainReach = reachOf(100, false);
    const plainPay = scaledPay(100, 1, 1, 1);
    setBandPerks(perksFor(['funfair', 'toyshop'])); // percussion, keys
    expect(reachOf(100, false)).toBeCloseTo(plainReach * 1.2);
    expect(scaledPay(100, 1, 1, 1)).toBe(Math.round(plainPay * 1.15));
    setBandPerks(null);
    expect(reachOf(100, false)).toBeCloseTo(plainReach);
  });
  it('a heart comes back after 25 s without loss, never past the most', () => {
    let st = { ms: 0, hearts: 2 };
    let healed = 0;
    for (let t = 0; t < 24_000; t += 100) {
      const r = regenStep(st, 100, 2, 3, PERK.regenMs);
      st = r.state;
      if (r.heal) healed++;
    }
    expect(healed).toBe(0);
    // A heart lost restarts the clock.
    st = regenStep(st, 100, 1, 3, PERK.regenMs).state;
    expect(st.ms).toBe(0);
    for (let t = 0; t < 25_100; t += 100) {
      const r = regenStep(st, 100, 1, 3, PERK.regenMs);
      st = r.state;
      if (r.heal) healed++;
    }
    expect(healed).toBe(1);
    expect(regenStep({ ms: 30_000, hearts: 3 }, 100, 3, 3, PERK.regenMs).heal).toBe(false);
  });
});

describe('helpers', () => {
  it('never aim at the boss, a shielded one, the singer or one leaving; weakest then nearest', () => {
    const list = [
      mk(1, { isBoss: true }),
      mk(2, { shield: 1 }),
      mk(3, { kind: 'singer' }),
      mk(4, { leaving: true }),
      mk(5, { hp: 2, x: 10, y: 10 }),
      mk(6, { x: 900, y: 900 }),
      mk(7, { x: 100, y: 100 }),
    ];
    expect(pickTarget(list, 0, 0, BOX, new Set())?.id).toBe(7);
    expect(pickTarget(list, 0, 0, BOX, new Set([7]))?.id).toBe(6);
    expect(pickTarget([mk(8, { x: -5 })], 0, 0, BOX, new Set())).toBeNull();
  });
  it('the band throws at most one drop per gap, however many play (the cap)', () => {
    for (const count of [1, 2, 3]) {
      const clock = new HelperClock(count, 0);
      let throws = 0;
      let last = -Infinity;
      for (let t = 0; t <= 60_000; t += 16) {
        const i = clock.due(t);
        if (i < 0) continue;
        expect(t - last).toBeGreaterThanOrEqual(HELPER.gapMs);
        last = t;
        clock.threw(i, t);
        throws++;
      }
      expect(throws).toBeLessThanOrEqual(maxThrows(count, 60_000));
      // Never more than ~1.1 pops a second: helpers, not the main damage.
      expect(throws / 60).toBeLessThanOrEqual(1000 / HELPER.gapMs + 0.05);
    }
    expect(HELPER.payShare).toBeLessThanOrEqual(0.5);
  });
});

describe('stage layout', () => {
  it('stands left of the launcher, below the play line, inside the view', () => {
    for (const v of [
      { left: 0, centreX: 640, bottom: 720, portrait: false },
      { left: 0, centreX: 360, bottom: 1558, portrait: true },
    ]) {
      const spots = stageSpots(3, v);
      for (const s of spots) {
        expect(s.x).toBeLessThan(v.centreX - 100);
        expect(s.x - s.height / 2).toBeGreaterThan(v.left);
        expect(s.y - s.height).toBeGreaterThan(v.bottom * 0.7);
      }
    }
  });
});
