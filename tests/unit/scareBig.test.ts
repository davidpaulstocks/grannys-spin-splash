/** The Garden's scarecrow falls in 0.4 of the hits (owner, 2026-12-31), and nobody else does. */
import { describe, expect, it } from 'vitest';

import { StandClock } from '../../src/scenes/carnival/bosspace/bossStandRules';
import { STAND_ON } from '../../src/scenes/carnival/bosspace/bossStand.data';
import { blowOf } from '../../src/scenes/carnival/bossread/bossReadRules';
import { SCARE_BIG } from '../../src/scenes/carnival/scarebig/scareBig.data';
import {
  scareBigAt,
  scareDamage,
  standShare,
} from '../../src/scenes/carnival/scarebig/scareBigRules';
import { bandedDamage, floorDue } from '../../src/scenes/carnival/bosses/rubberBand';
import { fightBoss, SKILLED } from '../../src/scenes/carnival/skill/bossFightModel';

const MAX = 18;
/** The landed hits of a lobber whose every throw finds the weak point, one each `gapMs`, stands and all. */
function hits(gapMs: number, big: boolean): number {
  const c = StandClock.forWorld(1, STAND_ON, big ? SCARE_BIG.hits : 1);
  let hp = MAX;
  let n = 0;
  let floorAt = -Infinity;
  for (let ms = 2600; hp > 0; ms += gapMs) {
    c.step(ms);
    const ok = floorDue(ms, floorAt);
    if (ok) floorAt = ms;
    const d = bandedDamage(0.35, ms, MAX, 1, ok) / 0.85;
    hp = c.take(hp, big ? scareDamage(d, MAX) : d, ms, MAX).hp;
    n++;
  }
  return n;
}

describe('scare big', () => {
  it('is the Garden alone, with a switch and a test link', () => {
    expect(scareBigAt('garden', '', true)).toBe(true);
    expect(scareBigAt('kitchen', '', true)).toBe(false);
    expect(scareBigAt('garden', '?scarebig=0', true)).toBe(false);
    expect(scareBigAt('garden', '?scarebig=0', false)).toBe(true);
    expect(standShare('kitchen')).toBe(1);
  });
  it('takes about 0.4 of the hits, however fast they come', () => {
    for (const gap of [500, 700, 1000, 2000]) {
      const share = hits(gap, true) / hits(gap, false);
      expect(share, `${gap} ms`).toBeGreaterThan(0.3);
      expect(share, `${gap} ms`).toBeLessThan(0.5);
    }
  });
  it('never fells him in fewer than three, and three of the biggest do', () => {
    let hp = MAX;
    for (let i = 0; i < SCARE_BIG.minHits; i++) {
      expect(hp).toBeGreaterThan(0);
      hp -= scareDamage(999, MAX);
    }
    expect(hp).toBeLessThanOrEqual(0);
    expect(scareDamage(0, MAX)).toBe(0);
  });
  it('is quicker on paper in the Garden and unchanged in the Kitchen', () => {
    const ms = (place: string, big: boolean): number =>
      fightBoss(place, SKILLED, 'bomb', 300000, true, true, big).ms;
    expect(ms('garden', true)).toBeLessThan(ms('garden', false) * 0.6);
    expect(ms('kitchen', true)).toBe(ms('kitchen', false));
  });
  it('has its own punch under the last blow', () => {
    expect(blowOf(false, 0, false, true)).toBe('bossBig');
    expect(blowOf(true, 1, true, true)).toBe('bossLast');
  });
});
