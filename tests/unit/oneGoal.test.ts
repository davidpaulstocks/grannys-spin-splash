/**
 * The fight has one goal (docs/WIN_AND_WHEEL_PLAN_2026-12-31.md, package P5): only four kinds of word on
 * the big banner, no padlocks, one blaster a world three rungs up, and a world as hard as it was.
 */

import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { fullMark } from '../../src/scenes/carnival/barfull/barfullRules';
import { giftsOn, milestonesOn } from '../../src/scenes/carnival/pulse/pulseSwitch';
import { resetGardenLen } from '../../src/scenes/carnival/gardenlen/gardenLen';
import { wholeSegment } from '../../src/scenes/carnival/goalbar/barEndRules';
import { barLayout } from '../../src/scenes/carnival/goalbar/goalbarLayout';
import { heartsRect, pauseRect, type HudView } from '../../src/scenes/carnival/hud/hudLayout';
import { BEFORE_RUNG } from '../../src/scenes/carnival/launchers/held/held.data';
import {
  beforeLauncher,
  boltsOnBoss,
  heldFormation,
  heldScale,
  specOf,
} from '../../src/scenes/carnival/launchers/held/heldRules';
import { prizeFor } from '../../src/scenes/carnival/launchers/held/worldPrize';
import { ladderPlan } from '../../src/scenes/carnival/prize/prizeRules';
import {
  padlocksOn,
  pickAllowed,
  rungsPerWorld,
  setReward,
} from '../../src/scenes/carnival/reward/rewardSwitch';
import { worldPrize } from '../../src/scenes/carnival/reward/rewardSeam';
import { featurePlan } from '../../src/scenes/carnival/setpiece/setPieceRules';
import { LADDER, simulateJourney } from '../../src/scenes/carnival/shop/launcherEconomy';
import { prizePrice } from '../../src/scenes/carnival/shop/prizePrice';
import { commitPurchase } from '../../src/scenes/carnival/shop/shopNext';
import {
  CASUAL_LOB,
  CASUAL_PULL,
  CHILD_LOB,
  SKILLED,
  fightBoss,
  type FightLauncher,
} from '../../src/scenes/carnival/skill/bossFightModel';
import { reloadMsFor } from '../../src/scenes/carnival/skill/reloadRules';
import { formationFor } from '../../src/scenes/carnival/waves/formationRules';
import { paceTimeline } from '../../src/scenes/carnival/waves/paceTimeline';
import { clearWord } from '../../src/scenes/carnival/waves/waveRules';
import { mayShout } from '../../src/scenes/carnival/words/playWords';

const ROOT = 'src/scenes/carnival';
const PLACES = MAP_PLACES.map((p) => p.id);

/** Every source file under `dir`, as paths. */
function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? sources(join(dir, e.name))
      : e.name.endsWith('.ts')
        ? [join(dir, e.name)]
        : [],
  );
}

beforeEach(() => {
  resetGardenLen('long');
  setReward(true);
});
afterEach(() => setReward(null));

/** Every caller of the big banner and what it says. A new caller fails the test until it is written here. */
const CALLERS: Readonly<Record<string, { calls: number; says: readonly string[] }>> = {
  'CarnivalBase.ts': { calls: 1, says: [] }, // hands Hidden's words on
  'CarnivalBoss.ts': { calls: 3, says: ['BOSS!', 'PHASE 2!', 'BOSS DOWN!'] },
  'CarnivalHud.ts': { calls: 1, says: [] }, // the banner itself, for `shoutBanner`
  'bigattack/BigAttacks.ts': { calls: 2, says: ['COUNTER!', 'BLOCKED!'] },
  'chain/chainFlair.ts': { calls: 2, says: ['NICE!', 'BIGGER SPLASH!'] },
  'greatgong/GreatGongDirector.ts': { calls: 1, says: ['GONG!'] },
  'hidden/Hidden.ts': { calls: 1, says: ['FOUND 2/5!', 'ALL FIVE FOUND!'] },
  'impact/killShow.ts': { calls: 1, says: ['PERFECT!'] },
  'purpose/freeBanner.ts': { calls: 1, says: ['FREE FERN!', 'FREE YOUR FRIENDS!'] },
  'setpiece/PieceFlair.ts': { calls: 2, says: ['GOLDEN PARADE!', 'PINATA!'] },
  'setpiece/SetPieceStage.ts': { calls: 2, says: ['PINATA!', 'GOLDEN PARADE!'] },
  'waves/WaveShow.ts': { calls: 3, says: ['WAVE 3', 'WAVE CLEAR!', 'WAVE OVER!'] },
};
const KEPT = ['', 'BOSS!', 'WAVE CLEAR!', 'COUNTER!', 'BLOCKED!'];

describe('the big banner in a fight', () => {
  it('has only the callers written down here', () => {
    const found: Record<string, number> = {};
    for (const path of sources(ROOT)) {
      const file = path.slice(ROOT.length + 1);
      if (file.startsWith('reward/')) continue;
      const text = readFileSync(path, 'utf8');
      const n = (text.match(/(\.shout\(|(?<!function )\bshoutBanner\()/g) ?? []).length;
      if (n > 0) found[file] = n;
    }
    expect(found).toEqual(
      Object.fromEntries(Object.entries(CALLERS).map(([f, c]) => [f, c.calls])),
    );
  });

  it('says only WAVE CLEAR!, COUNTER!, BLOCKED! and the villain, whoever asks', () => {
    for (const [file, c] of Object.entries(CALLERS))
      for (const word of c.says)
        for (const simple of [true, false])
          expect(mayShout(word, simple), `${file}: ${word}`).toBe(KEPT.includes(word));
    expect(clearWord('quota', 5)).toEqual({ text: 'WAVE CLEAR!', earned: true });
    expect(clearWord('time', 0).earned).toBe(false);
  });

  it('is asked in one place, and switched off it is Carnival Simple as before', () => {
    expect(readFileSync(`${ROOT}/CarnivalHud.ts`, 'utf8')).toContain(
      'mayShout(text, this._simple)',
    );
    setReward(false);
    expect(mayShout('FREE FERN!', true)).toBe(true);
    expect(mayShout('LEVEL 3', true)).toBe(true);
    expect(mayShout('COUNTER!', true)).toBe(false);
    expect(mayShout('PINATA!', false)).toBe(true);
  });

  it('JACKPOT is gone from the game', () => {
    for (const path of sources('src'))
      expect(/JACKPOT|Jackpot!/.test(readFileSync(path, 'utf8')), path).toBe(false);
  });
});

describe('one goal', () => {
  it('no padlocks, no cards, no timed prizes; one set piece a world', () => {
    expect(padlocksOn()).toBe(false);
    expect(pickAllowed()).toBe(false);
    expect(milestonesOn() || giftsOn()).toBe(false);
    for (const id of PLACES) expect(featurePlan(id, 0).length, id).toBeLessThanOrEqual(1);
    setReward(false);
    expect(padlocksOn() && milestonesOn() && giftsOn()).toBe(true);
    expect(featurePlan('garden', 0).length).toBeGreaterThan(1);
  });

  it('the bar fills once, from the first splash to the last wave cleared', () => {
    const full = fullMark(0);
    expect(wholeSegment(0, 0)).toMatchObject({ fill: 0, hits: 0, broken: 0 });
    expect(wholeSegment(full / 2, 0).fill).toBeCloseTo(0.5, 2);
    expect(wholeSegment(full * 0.999, 0).fill).toBeLessThan(1);
    expect(wholeSegment(full, 0)).toMatchObject({ fill: 1, hits: Math.round(full) });
    let last = -1;
    for (let p = 0; p <= full; p += full / 50) {
      const f = wholeSegment(p, 0).fill;
      expect(f).toBeGreaterThanOrEqual(last);
      last = f;
    }
  });

  const VIEWS: HudView[] = [
    { left: 0, right: 1280, top: 0, portrait: false },
    { left: -140, right: 1420, top: 0, portrait: false },
    { left: 0, right: 720, top: 0, portrait: true },
    { left: -150, right: 870, top: 0, portrait: true },
  ];
  it.each(VIEWS)('the villain, his prisoner and his blaster end the bar in %o', (v) => {
    const l = barLayout(v);
    expect(l.locks).toEqual([]);
    expect(l.slot).toBeNull();
    if (!l.end) throw new Error('no end');
    const pause = pauseRect(v);
    expect(l.bar.left).toBeGreaterThan(pause.x + pause.w);
    expect(l.bar.w).toBeGreaterThanOrEqual(80);
    expect(l.end.villain.x - l.end.villain.d / 2).toBeGreaterThanOrEqual(l.bar.left + l.bar.w);
    expect(l.end.blaster.x + l.end.blaster.w / 2).toBeLessThanOrEqual(heartsRect(v, 3).x);
    expect(l.end.friend.y).toBeGreaterThan(l.end.villain.y);
  });
});

describe('one blaster a world', () => {
  const save = { unlockedGuns: [LADDER[0] ?? ''], selectedGunId: LADDER[0] ?? '' };

  it('three rungs up, the two between owned with it: as many after 25 worlds as before', () => {
    let s = save;
    for (let w = 0; w < PLACES.length; w++) {
      const id = prizeFor(s.unlockedGuns, LADDER, rungsPerWorld());
      if (!id) throw new Error(`no prize in world ${w}`);
      expect(LADDER.indexOf(id)).toBe(3 * (w + 1));
      const price = prizePrice(id);
      const done = commitPurchase(s, id, price, price);
      if (!done) throw new Error('not bought');
      s = done.save;
      expect(s.selectedGunId).toBe(id);
      expect(new Set(s.unlockedGuns).size).toBe(s.unlockedGuns.length);
    }
    expect(s.unlockedGuns.length).toBe(1 + ladderPlan(LADDER.length, PLACES.length).onJourney);
  });

  it('gives the last ones at the ladder’s end, then nothing', () => {
    expect(prizeFor(LADDER.slice(0, -1), LADDER, 3)).toBe(LADDER.at(-1));
    expect(prizeFor(LADDER, LADDER, 3)).toBeNull();
  });

  it('is what the seam answers, and nothing with the switch off', () => {
    expect(LADDER).toContain(worldPrize());
    setReward(false);
    expect(worldPrize()).toBeNull();
    const id = LADDER[3] ?? '';
    expect(commitPurchase(save, id, 0, 0)?.save.unlockedGuns).toEqual([...save.unlockedGuns, id]);
  });
});

describe('a world is as hard as it was', () => {
  const held = (id: string, scale: number): FightLauncher => {
    const spec = specOf(id);
    if (!spec) throw new Error(id);
    const reloadMs = reloadMsFor(spec.id) * (spec.reloadMul ?? 1);
    return { bolts: boltsOnBoss(spec), reloadMs, scale };
  };
  const fight = (place: string, p: typeof SKILLED, h: FightLauncher): number =>
    fightBoss(place, p, 'bomb', 300_000, true, true, true, h).ms;

  it('the rungs held before are the simulated casual player’s', () => {
    const buys = simulateJourney('casual', 3 * 3600);
    BEFORE_RUNG.forEach((rung, w) => {
      // In the first three worlds the villain's own chest came after the fight.
      const owned = buys.filter((b) => (w < 3 ? b.world < w : b.world <= w)).length;
      // The last buy of a later world may come before or after its villain.
      expect(Math.abs(owned - rung), `world ${w + 1}`).toBeLessThanOrEqual(1);
    });
  });

  it('the first eight villains take a driven player within 10% of the time they took', () => {
    for (let w = 0; w < 8; w++) {
      const place = PLACES[w] ?? '';
      const now = LADDER[3 * w] ?? '';
      const was = beforeLauncher(w);
      for (const p of [SKILLED, CASUAL_PULL, CASUAL_LOB, CHILD_LOB]) {
        const before = fight(place, p, held(was, 1));
        const after = fight(place, p, held(now, heldScale(w, now)));
        expect(Math.abs(after / before - 1), `${place} ${p.name} ${before} ${after}`).toBeLessThan(
          0.1,
        );
      }
    }
  });

  it('no wave comes later than it did, nor does the villain', () => {
    for (let w = 0; w < 8; w++) {
      const place = PLACES[w] ?? '';
      const now = specOf(LADDER[3 * w] ?? '');
      const was = specOf(beforeLauncher(w));
      if (!now || !was) throw new Error(place);
      for (const portrait of [true, false]) {
        const f = heldFormation(formationFor(now.id, portrait), w, portrait);
        expect(f.size).toBe(formationFor(was.id, portrait).size);
        const beats = (on: boolean, size: number): number[] => {
          setReward(on);
          return paceTimeline(place, size)
            .beats.filter((b) => b.what === 'wave' || b.what === 'boss')
            .map((b) => b.ms);
        };
        const before = beats(false, formationFor(was.id, portrait).size);
        const after = beats(true, f.size);
        expect(after).toHaveLength(before.length);
        after.forEach((ms, i) =>
          expect(ms, `${place} beat ${i}`).toBeLessThanOrEqual(before[i] ?? 0),
        );
      }
    }
  });

  it('holds for a player who is ahead of or behind the ladder, within its limits', () => {
    for (let w = 0; w < PLACES.length; w++)
      for (const id of LADDER) {
        const k = heldScale(w, id);
        expect(k).toBeGreaterThanOrEqual(0.2);
        expect(k).toBeLessThanOrEqual(5);
      }
  });
});
