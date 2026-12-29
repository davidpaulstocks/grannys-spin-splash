import { describe, expect, it, vi } from 'vitest';

// These pin the legacy assist rules; free aim (the default) has its own tests in freeaim.test.ts.
vi.mock('../../src/scenes/carnival/freeaim/freeaim.data', async (orig) => ({
  ...(await orig<typeof import('../../src/scenes/carnival/freeaim/freeaim.data')>()),
  FREEAIM_ON: false,
  FIXES_ON: false,
}));

import {
  ghostAlpha,
  isGone,
  spawnMotion,
  stepMotion,
  type Bounds,
} from '../../src/scenes/carnival/behaviours';
import { BOSS_DEFS } from '../../src/scenes/carnival/boss.data';
import {
  bossForRound,
  bossHp,
  launchesFor,
  onWeakPoint,
  phaseIndex,
  pickAttack,
  weakPoint,
} from '../../src/scenes/carnival/bossRules';
import {
  Combo,
  chainWord,
  goldFor,
  goldMultiplier,
  missilePenalty,
  stealAmount,
} from '../../src/scenes/carnival/carnivalRules';
import { BEHAVIOUR_IDS } from '../../src/scenes/carnival/targets.data';
import { TARGET_DEFS, targetDef } from '../../src/scenes/carnival/targets.data';
import { qualityOf, reactionFor, damageFor } from '../../src/scenes/carnival/reactions';
import {
  assistedAim,
  assistStrength,
  homeAngle,
  powerTier,
} from '../../src/scenes/carnival/powerRules';
import { WaveDirector, drawDef, eligible, waveSpec } from '../../src/scenes/carnival/waveDirector';
import { WAVE_MS, WAVES_PER_ROUND } from '../../src/scenes/carnival/carnival.data';

const bounds: Bounds = { left: 0, right: 1280, top: 70, bottom: 570 };
const seeded = (seed = 7) => {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
};

describe('target table', () => {
  it('has about 25 field types, unique ids, and every behaviour is known', () => {
    const ids = TARGET_DEFS.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(TARGET_DEFS.filter((d) => !d.boss).length).toBeGreaterThanOrEqual(25);
    for (const d of TARGET_DEFS) expect(BEHAVIOUR_IDS).toContain(d.behaviour);
  });
  it('every boss row points at a boss def', () => {
    for (const b of BOSS_DEFS) expect(targetDef(b.defId).boss).toBe(true);
  });
});

describe('behaviours', () => {
  it('every behaviour spawns off the field, enters it and eventually is gone', () => {
    for (const id of BEHAVIOUR_IDS) {
      if (id === 'anchor') continue;
      const rng = seeded(3);
      const m = spawnMotion(id, 120, 300, bounds, rng);
      let entered = false;
      let gone = false;
      for (let t = 0; t < 60 * 50 && !gone; t++) {
        stepMotion(id, m, 1 / 60, bounds, id === 'orbit' ? 1.2 : 300, 120);
        if (m.x > 0 && m.x < 1280 && m.y > 70 && m.y < 570) entered = true;
        gone = isGone(m, 120, bounds);
      }
      expect(entered, id).toBe(true);
      expect(gone, id).toBe(true);
    }
  });
  it('one that runs off before it ever came right in is gone too', () => {
    const m = spawnMotion('straight', 100, 100, bounds, seeded());
    Object.assign(m, { age: 2, x: 3000, entered: false, leaving: false });
    expect(isGone(m, 120, bounds)).toBe(false);
    m.leaving = true;
    expect(isGone(m, 120, bounds)).toBe(true);
  });
  it('only a ghost fades', () => {
    const m = spawnMotion('ghost', 100, 100, bounds, seeded());
    m.age = 0.9;
    expect(ghostAlpha('straight', m)).toBe(1);
    expect(ghostAlpha('ghost', m)).toBeLessThanOrEqual(1);
  });
});

describe('hits', () => {
  it('grades a hit by its distance from the centre', () => {
    expect(qualityOf(5, 100)).toBe('bullseye');
    expect(qualityOf(50, 100)).toBe('clean');
    expect(qualityOf(95, 100)).toBe('graze');
    expect(damageFor('bullseye')).toBeGreaterThan(damageFor('graze'));
  });
  it('a clean hit flings a plain target, a graze only pops it', () => {
    expect(reactionFor('plain', 'bullseye')).toBe('spinfly');
    expect(reactionFor('plain', 'graze')).toBe('pop');
    expect(reactionFor('blocker', 'clean')).toBe('deflate');
  });
});

describe('combo and gold', () => {
  it('chains within the window and breaks after it', () => {
    const c = new Combo();
    c.hit(0);
    c.hit(500);
    expect(c.chain).toBe(2);
    expect(c.tick(5000)).toBe(true);
    expect(c.chain).toBe(1);
  });
  it('multiplier climbs every five and is capped', () => {
    expect(goldMultiplier(1)).toBe(1);
    expect(goldMultiplier(5)).toBe(1.5);
    expect(goldMultiplier(500)).toBe(4);
    expect(chainWord(10)).toBe('WOW!');
  });
  it('baddies pay more than plain targets', () => {
    expect(goldFor(20, 'baddie', 1, 1)).toBeGreaterThan(goldFor(20, 'plain', 1, 1));
  });
  it('thieves and missiles never take more than there is', () => {
    expect(stealAmount(0)).toBe(0);
    expect(stealAmount(10)).toBe(10);
    expect(stealAmount(1000)).toBe(100);
    expect(missilePenalty(10, 0.06, 25)).toBe(10);
  });
});

describe('power and assist', () => {
  it('rises with the chain and with time, never above tier 3', () => {
    expect(powerTier(0, 0)).toBe(0);
    expect(powerTier(0, 10000)).toBe(1);
    expect(powerTier(10, 0)).toBe(2);
    expect(powerTier(99, 0)).toBe(3);
  });
  it('assist is strong early and eases later', () => {
    expect(assistStrength(0)).toBe(1);
    expect(assistStrength(60000)).toBeLessThan(assistStrength(10000));
    expect(assistStrength(999999)).toBeGreaterThan(0);
  });
  it('a near miss is pulled toward the target; a hit stays; a far shot is untouched', () => {
    const t = [{ x: 500, y: 300, r: 50 }];
    const near = assistedAim(580, 300, t, 1, false);
    expect(near.target).toBe(0);
    expect(near.x).toBeLessThan(580);
    expect(assistedAim(520, 300, t, 1, false).x).toBe(520);
    expect(assistedAim(1000, 300, t, 1, false).target).toBe(-1);
  });
  it('homing turns the short way and no faster than its rate', () => {
    expect(homeAngle(0, 3, 1, 0.01)).toBeLessThan(0.1);
    expect(homeAngle(3, -3, 1, 1)).toBeGreaterThan(3);
  });
});

describe('wave director', () => {
  it('opens with action, announces five waves, then the boss, then waits for the results', () => {
    // A later world: the first three play fewer waves (`placePace`, `placePace.test.ts`).
    const d = new WaveDirector(seeded(11), 'jungle');
    const view = { alive: 0, instrumentsAlive: 0, instrumentsFree: 0, bossAlive: false, gold: 500 };
    const first = d.update(16, view);
    expect(first.newWave).toBe(1);
    expect(first.spawns.length).toBeGreaterThanOrEqual(3);
    const waves: number[] = [];
    let boss = 0;
    // The wall is emptied by the player a moment after each throw: every wave clears by its count.
    let alive = 0;
    for (let ms = 0; ms < WAVE_MS * WAVES_PER_ROUND * 2; ms += 100) {
      const o = d.update(100, { ...view, alive, instrumentsAlive: 3, instrumentsFree: 3 });
      alive = Math.max(0, alive + o.spawns.length - 2);
      if (o.newWave) waves.push(o.newWave);
      if (o.startBoss) boss++;
    }
    expect(waves).toEqual([2, 3, 4, 5]);
    expect(boss).toBe(1);
    d.bossDone();
    expect(d.update(100, view).spawns).toEqual([]);
    d.nextRound();
    expect(d.update(16, view).newWave).toBe(WAVES_PER_ROUND + 1);
  });
  it('later waves are faster and harder, and the second round harder again', () => {
    expect(waveSpec(5).spawnGapMs).toBeLessThan(waveSpec(1).spawnGapMs);
    expect(waveSpec(5).maxAlive).toBeGreaterThan(waveSpec(1).maxAlive);
    expect(waveSpec(WAVES_PER_ROUND + 1).hpScale).toBeGreaterThan(waveSpec(1).hpScale);
  });
  it('no blockers without a free instrument, no thieves without gold', () => {
    const kinds = (v: { instrumentsFree: number; gold: number }) =>
      eligible(5, v).map((x) => x.kind);
    expect(kinds({ instrumentsFree: 0, gold: 0 })).not.toContain('blocker');
    expect(kinds({ instrumentsFree: 0, gold: 0 })).not.toContain('thief');
    expect(kinds({ instrumentsFree: 2, gold: 900 })).toContain('blocker');
    expect(drawDef([], seeded())).toBeNull();
  });
});

describe('boss rules', () => {
  const row = bossForRound(0);
  it('has three phases that begin at falling health and bosses take turns', () => {
    const hp = bossHp(row, 0);
    expect(phaseIndex(hp, hp, row.phases)).toBe(0);
    expect(phaseIndex(hp * 0.5, hp, row.phases)).toBe(1);
    expect(phaseIndex(hp * 0.1, hp, row.phases)).toBe(2);
    expect(bossForRound(1).id).not.toBe(row.id);
    expect(bossHp(row, 1)).toBeGreaterThan(bossHp(row, 0));
  });
  it('the weak point moves with the body and needs a close shot', () => {
    const wp = weakPoint(row, 400, 200, 500);
    expect(onWeakPoint(wp, wp.x + 1, wp.y)).toBe(true);
    expect(onWeakPoint(wp, wp.x + 400, wp.y)).toBe(false);
  });
  it('never repeats an attack when there is a choice, and launches every missile', () => {
    const phase = row.phases[1];
    if (!phase) throw new Error('phase');
    for (let i = 0; i < 20; i++) expect(pickAttack(phase, 'fan', seeded(i + 1)).id).not.toBe('fan');
    for (const p of row.phases) {
      for (const a of p.attacks) {
        const l = launchesFor(
          a,
          600,
          200,
          640,
          640,
          { left: 0, right: 1280, top: 70, bottom: 640 },
          seeded(),
        );
        expect(l).toHaveLength(a.count);
      }
    }
  });
});
