import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { BOSS_GIVE_UP_MS } from '../../src/scenes/carnival/boss.data';
import { hpAt } from '../../src/scenes/carnival/bosses/placeBossRules';
import {
  NO_BIG,
  bigDue,
  bigTierFor,
  counterBonus,
  interrupts,
  windupMs,
} from '../../src/scenes/carnival/bigattack/bigAttackRules';
import { BOSS_GRACE } from '../../src/scenes/carnival/jeopardy/jeopardy.data';
import type { LauncherId } from '../../src/scenes/carnival/launchers/launcher.types';
import { SKILLED, TAP_SPAMMER, fightBoss } from '../../src/scenes/carnival/skill/bossFightModel';
import { hintDue, pullHintFrame, PULL_HINT } from '../../src/scenes/carnival/skill/pullHintRules';
import {
  guardOpen,
  guardReset,
  guardThrown,
  guardWindup,
  openMsFor,
  pressFate,
  reloadMsFor,
  reloadShare,
} from '../../src/scenes/carnival/skill/reloadRules';
import {
  LOB,
  bossGoldScale,
  bossHitFor,
  creatureDamage,
  pulledShot,
  scaledHp,
  shotStrength,
  swoopWeight,
} from '../../src/scenes/carnival/skill/shotRules';
import { GUARD, RELOAD_BUFFER_MS, SHOT } from '../../src/scenes/carnival/skill/skill.data';

const PLACES = MAP_PLACES.slice(0, 25).map((p) => p.id);

describe('shots', () => {
  it('a full pull is a PERFECT, a lighter one a pull, a tap a lob', () => {
    expect(pulledShot(1).kind).toBe('perfect');
    expect(pulledShot(0.5).kind).toBe('pull');
    expect(LOB.kind).toBe('lob');
    expect(LOB.power).toBe(SHOT.lobPower);
  });

  it('strength: a lob is a third of a full pull, a PERFECT more', () => {
    expect(shotStrength(LOB)).toBe(SHOT.lobBoss);
    expect(shotStrength(pulledShot(0))).toBe(SHOT.pullMin);
    expect(shotStrength(pulledShot(0.9))).toBeCloseTo(0.96);
    expect(shotStrength(pulledShot(1))).toBe(SHOT.perfect);
  });

  it('the boss: a lob on his guard tinks (a sliver, never the weak point); a pull cracks it; open pays more', () => {
    const tink = bossHitFor(true, 1, false, LOB);
    expect(tink.tink).toBe(true);
    expect(tink.weak).toBe(false);
    expect(tink.damage).toBeCloseTo(SHOT.lobBoss * GUARD.tink);
    const lobOpen = bossHitFor(true, 1, true, LOB);
    expect(lobOpen).toEqual({ damage: SHOT.lobBoss, weak: true, tink: false });
    const pull = bossHitFor(true, 1, false, pulledShot(0.5));
    expect(pull.weak).toBe(true);
    expect(pull.damage).toBeCloseTo(0.8);
    expect(bossHitFor(true, 1, true, pulledShot(1)).damage).toBeCloseTo(
      SHOT.perfect * GUARD.openBonus,
    );
  });

  it('with no throw known (an older path) the old damage stands', () => {
    expect(bossHitFor(true, 2, false, null)).toEqual({ damage: 2, weak: true, tink: false });
    expect(bossHitFor(false, 0.5, false, undefined).damage).toBe(0.5);
  });

  it('creatures: a lob pops a one-hit creature, counts half on a heavy one, full with a cutting launcher', () => {
    expect(creatureDamage(1, 1, LOB, 0)).toBe(1);
    expect(creatureDamage(1, 3, LOB, 0)).toBe(SHOT.lobMultiHit);
    expect(creatureDamage(2, 3, LOB, 0)).toBe(1);
    expect(creatureDamage(1, 3, LOB, 1)).toBe(1);
    expect(creatureDamage(1, 3, pulledShot(0.3), 0)).toBe(1);
    expect(swoopWeight(LOB, 3, 0)).toBe(0.5);
    expect(swoopWeight(null, 3, 0)).toBe(1);
  });

  it('a lob on the boss pays a smaller share of gold', () => {
    expect(bossGoldScale(LOB)).toBeLessThan(1);
    expect(bossGoldScale(pulledShot(1))).toBe(1);
    expect(bossGoldScale(null)).toBe(1);
  });

  it('boss hit points rise with the journey and stay counted in full-pull hits', () => {
    for (let i = 1; i < 25; i++)
      expect(scaledHp(hpAt(i), i)).toBeGreaterThanOrEqual(scaledHp(hpAt(0), 0));
    expect(scaledHp(hpAt(0), 0)).toBeGreaterThan(hpAt(0));
  });
});

describe('reload and guard', () => {
  it('a press during the reload is ignored, one in its last moment is kept, one after it throws', () => {
    expect(pressFate(1000, 900)).toBe('throw');
    expect(pressFate(1000, 1000)).toBe('throw');
    expect(pressFate(1000, 1000 + RELOAD_BUFFER_MS)).toBe('buffer');
    expect(pressFate(1000, 1001 + RELOAD_BUFFER_MS)).toBe('ignore');
  });

  it('quick engines reload sooner, every reload is within 350 to 450 ms', () => {
    const ids: LauncherId[] = [
      'bomb',
      'bouncer',
      'triple',
      'puddle',
      'wide',
      'lobber',
      'piercer',
      'rapid',
    ];
    for (const id of ids) {
      expect(reloadMsFor(id)).toBeGreaterThanOrEqual(350);
      expect(reloadMsFor(id)).toBeLessThanOrEqual(450);
    }
    expect(reloadMsFor('rapid')).toBeLessThan(reloadMsFor('bomb'));
  });

  it('the pouch fills over the reload', () => {
    expect(reloadShare(1000, 1450, 450)).toBe(0);
    expect(reloadShare(1225, 1450, 450)).toBeCloseTo(0.5);
    expect(reloadShare(1500, 1450, 450)).toBe(1);
  });

  it('the guard: open until his first wind-up, covered while he winds up, open for a while after he throws', () => {
    let g = guardReset(1200);
    expect(guardOpen(g, 500)).toBe(true);
    g = guardWindup(g, 1200);
    expect(guardOpen(g, 1300)).toBe(false);
    g = guardThrown(g, 2000, openMsFor(0));
    expect(guardOpen(g, 2000 + openMsFor(0) - 1)).toBe(true);
    expect(guardOpen(g, 2000 + openMsFor(0))).toBe(false);
    expect(openMsFor(0)).toBeGreaterThanOrEqual(1500);
    expect(openMsFor(24)).toBeGreaterThanOrEqual(1500);
    expect(openMsFor(0)).toBeLessThanOrEqual(2500);
  });
});

describe('the pull hint', () => {
  it('presses, drags back, holds on the ready ring, lets go and a drop flies', () => {
    expect(pullHintFrame(0).pull).toBe(0);
    expect(pullHintFrame(PULL_HINT.pullToMs + 10).ready).toBe(true);
    expect(pullHintFrame(PULL_HINT.pullToMs + 10).pull).toBe(1);
    expect(pullHintFrame(PULL_HINT.holdToMs + 100).bolt).toBeGreaterThan(0);
    expect(pullHintFrame(100).bolt).toBe(-1);
  });

  it('is due only after a few lobs and only if never taught', () => {
    expect(hintDue(2, 3, false)).toBe(false);
    expect(hintDue(3, 3, false)).toBe(true);
    expect(hintDue(9, 3, true)).toBe(false);
  });
});

describe('the boss fight model: tapping works but is slow, a drawn-back player wins in a fair time', () => {
  const launchers: LauncherId[] = ['bomb', 'piercer', 'rapid', 'triple'];

  it('tap-spam takes 2.5 to 4 times as long as a skilled player on every boss past the rubber band (world 9 on)', () => {
    for (const place of PLACES.slice(8))
      for (const l of launchers) {
        const skilled = fightBoss(place, SKILLED, l);
        const spam = fightBoss(place, TAP_SPAMMER, l);
        const ratio = spam.ms / skilled.ms;
        expect(ratio, `${place} ${l} ratio ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(2.5);
        expect(ratio, `${place} ${l} ratio ${ratio.toFixed(2)}`).toBeLessThanOrEqual(4);
      }
  });

  it('inside the rubber band (worlds 1 to 8) tapping faster never beats a skilled player by much', () => {
    for (const place of PLACES.slice(0, 8))
      for (const l of launchers) {
        const skilled = fightBoss(place, SKILLED, l);
        const spam = fightBoss(place, TAP_SPAMMER, l);
        expect(spam.ms, `${place} ${l}`).toBeGreaterThanOrEqual(skilled.ms * 0.85);
      }
  });

  it('a skilled fight is 8 to 20 s at the first three bosses and well inside his patience at every boss', () => {
    PLACES.forEach((place, i) => {
      const ms = fightBoss(place, SKILLED).ms;
      if (i < 3) {
        // 12 s before the first two bosses were paced (bosspace/, playtest 25f).
        // The Garden's takes 0.4 of the hits since 2026-12-31 (scarebig/); on paper he makes no stand, in play about 9 s.
        expect(ms, place).toBeGreaterThanOrEqual(i === 0 ? 4000 : 8000);
        expect(ms, place).toBeLessThanOrEqual(20000);
      }
      expect(ms, place).toBeLessThanOrEqual(30000);
      expect(ms, place).toBeLessThan(BOSS_GIVE_UP_MS);
    });
  });

  it('a tap-spammer can still win, faces more aimed bombs, and earns less gold a second but not drastically', () => {
    // Inside the rubber band (worlds 1 to 8) the fights are about as long, so only the rules hold there.
    for (const place of PLACES.slice(0, 8)) {
      const spam = fightBoss(place, TAP_SPAMMER);
      expect(spam.ms).toBeLessThan(60000);
      expect(spam.countered).toBe(0);
      if (place === PLACES[0]) expect(spam.bigLanded).toBeLessThanOrEqual(spam.big);
      else expect(spam.bigLanded).toBe(spam.big);
    }
    for (const place of PLACES.slice(8)) {
      const skilled = fightBoss(place, SKILLED);
      const spam = fightBoss(place, TAP_SPAMMER);
      expect(spam.ms).toBeLessThan(300000);
      expect(spam.aimedBombs).toBeGreaterThan(skilled.aimedBombs);
      // Big attacks: the spammer never stops one (each costs a heart); the drawn-back player counters them.
      expect(spam.big).toBeGreaterThanOrEqual(1);
      expect(spam.countered).toBe(0);
      expect(spam.bigLanded).toBe(spam.big);
      expect(skilled.countered).toBeGreaterThanOrEqual(1);
      expect(skilled.bigLanded).toBeLessThanOrEqual(1);
      const share = spam.gold / spam.ms / (skilled.gold / skilled.ms);
      expect(share, place).toBeGreaterThan(0.4);
      expect(share, place).toBeLessThan(1);
    }
    expect(fightBoss('garden', TAP_SPAMMER).ms).toBeLessThanOrEqual(40000);
  });
});

describe('big attacks (lunge and fast shot)', () => {
  it('escalates by world: one lunge a fight in the first three, fast shots and more later, cooldowns of 6 s or more', () => {
    expect(bigTierFor(1).max).toBe(1); // the Garden shows his lunge since HEARTLOSS 2026-12-29
    const first = bigTierFor(2);
    expect(first.max).toBe(1);
    expect(first.fastMs).toBe(0);
    expect(first.pattern).toEqual(['lunge']);
    for (let w = 1; w <= 25; w++) {
      const t = bigTierFor(w);
      expect(t.firstAtMs).toBeGreaterThan(BOSS_GRACE.aimFromMs);
      expect(t.cooldownMs).toBeGreaterThanOrEqual(6000);
      expect(t.lungeMs).toBeGreaterThanOrEqual(1000);
      expect(t.lungeMs).toBeLessThanOrEqual(1400);
      if (t.fastMs > 0) expect(t.fastMs).toBeGreaterThanOrEqual(600);
      if (w > 1) expect(t.max).toBeGreaterThanOrEqual(bigTierFor(w - 1).max);
    }
    expect(bigTierFor(25).fastMs).toBeGreaterThan(0);
  });

  it('is due only after its first moment, never twice within the cooldown, never past its number', () => {
    const t = bigTierFor(10);
    expect(bigDue(t, NO_BIG, t.firstAtMs - 1)).toBeNull();
    expect(bigDue(t, NO_BIG, t.firstAtMs)).toBe('lunge');
    expect(bigDue(t, { count: 1, lastEndMs: 9000 }, 9000 + t.cooldownMs - 1)).toBeNull();
    expect(bigDue(t, { count: 1, lastEndMs: 9000 }, 9000 + t.cooldownMs)).toBe('fast');
    expect(bigDue(t, { count: t.max, lastEndMs: 0 }, 99999)).toBeNull();
    expect(bigDue(bigTierFor(2), { count: 1, lastEndMs: 0 }, 99999)).toBeNull();
  });

  it('only a drawn-back throw stops a wind-up, and a counter does big damage', () => {
    expect(interrupts(LOB)).toBe(false);
    expect(interrupts(null)).toBe(false);
    expect(interrupts(pulledShot(0.4))).toBe(true);
    expect(interrupts(pulledShot(1))).toBe(true);
    expect(counterBonus(1)).toBeGreaterThan(1);
    expect(windupMs(bigTierFor(20), 'fast')).toBe(Math.max(800, bigTierFor(20).fastMs)); // never under 0.8 s
  });
});
