import { beforeEach, describe, expect, it } from 'vitest';

import { DEMO, PACK, PACK_WHEN } from '../../src/scenes/carnival/charge/chargeLesson.data';
import {
  demoFrame,
  demoWanted,
  lessonLearned,
  packDrift,
  packDue,
  packSlots,
  type DemoCtx,
  type PackCtx,
} from '../../src/scenes/carnival/charge/lessonRules';
import {
  fullBlastsEver,
  noteFullBlast,
  setLessonListener,
} from '../../src/scenes/carnival/charge/lessonState';
import { saveManager } from '../../src/systems/SaveManager';

const GARDEN: PackCtx = {
  placeId: 'garden',
  round: 0,
  inRound: 2,
  phase: 'run',
  runMs: 100,
  seen: false,
  firstEver: true,
  blasts: 0,
  blastHere: false,
  placeMs: 20000,
  packsHere: 0,
  first10: false,
  coldOpen: false,
  bossNear: false,
};

describe('pack trigger', () => {
  it('comes in a first-ever Garden at wave 2, once the first ten seconds are over', () => {
    expect(packDue(GARDEN, true)).toBe('garden');
    expect(packDue({ ...GARDEN, first10: true }, true)).toBeNull();
    expect(packDue({ ...GARDEN, inRound: 1 }, true)).toBeNull();
    expect(packDue({ ...GARDEN, firstEver: false }, true)).toBeNull();
    expect(packDue({ ...GARDEN, seen: true }, true)).toBeNull();
    expect(packDue({ ...GARDEN, round: 1 }, true)).toBeNull();
  });

  it('never in a wave that is not running, nor late in its run, nor near the boss or the cold open', () => {
    expect(packDue({ ...GARDEN, phase: 'intro' }, true)).toBeNull();
    expect(packDue({ ...GARDEN, runMs: PACK_WHEN.lateMs + 1 }, true)).toBeNull();
    expect(packDue({ ...GARDEN, bossNear: true }, true)).toBeNull();
    expect(packDue({ ...GARDEN, coldOpen: true }, true)).toBeNull();
  });

  it("comes as the Kitchen's first wave only for a player who has never fired a full blast", () => {
    const k = { ...GARDEN, placeId: 'kitchen', inRound: 1, firstEver: false, placeMs: 1000 };
    expect(packDue(k, true)).toBe('kitchen');
    expect(packDue({ ...k, blasts: 1 }, true)).toBeNull();
  });

  it('re-teaches in the Kitchen after 40 s with no full blast there, until two blasts ever', () => {
    const k = { ...GARDEN, placeId: 'kitchen', inRound: 3, firstEver: false, blasts: 1 };
    expect(packDue({ ...k, placeMs: PACK_WHEN.reteachMs - 1 }, true)).toBeNull();
    expect(packDue({ ...k, placeMs: PACK_WHEN.reteachMs }, true)).toBe('reteach');
    expect(packDue({ ...k, placeMs: PACK_WHEN.reteachMs, blastHere: true }, true)).toBeNull();
    expect(packDue({ ...k, placeMs: 60000, blasts: 2 }, true)).toBeNull();
    expect(packDue({ ...k, placeMs: 60000, packsHere: PACK_WHEN.maxPerPlace }, true)).toBeNull();
  });

  it('never outside the first two worlds, nor with the switch off', () => {
    expect(packDue({ ...GARDEN, placeId: 'workshop', placeMs: 90000 }, true)).toBeNull();
    expect(packDue(GARDEN, false)).toBeNull();
    expect(lessonLearned(0, false)).toBe(true);
    expect(lessonLearned(PACK_WHEN.learnedAfter, true)).toBe(true);
    expect(lessonLearned(1, true)).toBe(false);
  });
});

describe('demo start and stop', () => {
  const ON: DemoCtx = {
    alive: 12,
    sincePackMs: DEMO.afterMs,
    holding: false,
    triedHere: false,
    blasts: 0,
    blastSincePack: false,
  };
  it('starts 2.5 s on with the pack still standing', () => {
    expect(demoWanted(ON, true)).toBe(true);
    expect(demoWanted({ ...ON, sincePackMs: DEMO.afterMs - 1 }, true)).toBe(false);
    expect(demoWanted({ ...ON, alive: DEMO.minAlive - 1 }, true)).toBe(false);
  });
  it('stops for any hold and for good after a full blast', () => {
    expect(demoWanted({ ...ON, holding: true }, true)).toBe(false);
    expect(demoWanted({ ...ON, blastSincePack: true }, true)).toBe(false);
    expect(demoWanted({ ...ON, blasts: PACK_WHEN.learnedAfter }, true)).toBe(false);
  });
  it('keeps teaching a player who tried and let go too soon, even with fewer left', () => {
    expect(demoWanted({ ...ON, alive: 3, triedHere: true }, true)).toBe(true);
    expect(demoWanted({ ...ON, alive: 0, triedHere: true }, true)).toBe(false);
  });
  it('loops every 4 s: reach, pull, hold (the ring fills), release, rest', () => {
    expect(demoFrame(0).beat).toBe('reach');
    expect(demoFrame(DEMO.reachMs + 1).beat).toBe('pull');
    const holdMid = demoFrame(DEMO.reachMs + DEMO.pullMs + DEMO.holdMs / 2);
    expect(holdMid.beat).toBe('hold');
    expect(holdMid.fill).toBeCloseTo(0.5, 2);
    expect(demoFrame(DEMO.reachMs + DEMO.pullMs + DEMO.holdMs + 1).beat).toBe('release');
    expect(demoFrame(DEMO.loopMs - 1).beat).toBe('rest');
    expect(demoFrame(DEMO.loopMs + 1)).toMatchObject({ beat: 'reach', loop: 1 });
  });
});

describe('pack layout', () => {
  it('is a stack of 12, centred, each slot apart', () => {
    for (const g of [PACK.portrait, PACK.landscape]) {
      const s = packSlots(g.cols, g.rows, 100);
      expect(s).toHaveLength(12);
      const mx = s.reduce((a, b) => a + b.dx, 0) / s.length;
      expect(Math.abs(mx)).toBeLessThan(30);
      for (let i = 0; i < s.length; i++)
        for (let j = i + 1; j < s.length; j++)
          expect(Math.hypot(s[i].dx - s[j].dx, s[i].dy - s[j].dy)).toBeGreaterThan(60);
    }
  });
  it('drops in, then sways within its bounds', () => {
    expect(packDrift(0).arrive).toBe(0);
    expect(packDrift(PACK.arriveMs).arrive).toBe(1);
    for (let t = 0; t < 20000; t += 137)
      expect(Math.abs(packDrift(t).x)).toBeLessThanOrEqual(PACK.swayPx);
  });
});

describe('first-blast flag', () => {
  beforeEach(() => {
    const { chargeFirstBlast: _f, chargeBlasts: _b, ...rest } = saveManager.load();
    saveManager.save(rest);
  });
  it('is first only once, and counts every full blast in the save', () => {
    const heard: boolean[] = [];
    setLessonListener({
      holdStarted: () => undefined,
      fullBlast: (f) => heard.push(f),
    });
    expect(fullBlastsEver()).toBe(0);
    expect(noteFullBlast()).toBe(true);
    expect(noteFullBlast()).toBe(false);
    expect(heard).toEqual([true, false]);
    expect(fullBlastsEver()).toBe(2);
    expect(saveManager.load().chargeFirstBlast).toBe(true);
    expect(lessonLearned(fullBlastsEver(), true)).toBe(true);
    setLessonListener(null);
  });
  it('reads an older save with only the flag as one blast', () => {
    const s = saveManager.load();
    saveManager.save({ ...s, chargeFirstBlast: true });
    expect(fullBlastsEver()).toBe(1);
  });
});
