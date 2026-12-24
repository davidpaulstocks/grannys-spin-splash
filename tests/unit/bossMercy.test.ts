import { appendFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { bossRowForPlace } from '../../src/scenes/carnival/bosses/placeBossRules';
import { HEART } from '../../src/scenes/carnival/jeopardy/jeopardy.data';
import { FINISH, MERCY } from '../../src/scenes/carnival/jeopardy/mercy/mercy.data';
import {
  bossShare,
  comeBackHp,
  mercySaves,
  nearlyBeaten,
  type MercyAsk,
} from '../../src/scenes/carnival/jeopardy/mercy/mercyRules';
import {
  SKILLED,
  TAP_SPAMMER,
  fightBoss,
  type PlayerProfile,
} from '../../src/scenes/carnival/skill/bossFightModel';

const PLACES = MAP_PLACES.slice(0, 25).map((p) => p.id);

const ask = (over: Partial<MercyAsk> = {}): MercyAsk => ({
  fighting: true,
  hp: 2,
  maxHp: 10,
  hearts: 1,
  invincible: false,
  usedThisFight: false,
  revivedThisFight: false,
  ...over,
});

describe('the boss mercy (pure rules)', () => {
  it('forgives a would-be knock-out only at or under a quarter of his health', () => {
    expect(MERCY.bossShare).toBe(0.25);
    expect(mercySaves(ask({ hp: 2.5 }))).toBe(true);
    expect(mercySaves(ask({ hp: 1 }))).toBe(true);
    expect(mercySaves(ask({ hp: 2.6 }))).toBe(false);
    expect(mercySaves(ask({ hp: 6 }))).toBe(false);
  });

  it('only on the last heart, never while she blinks, never out of a live fight or once he is beaten', () => {
    expect(mercySaves(ask({ hearts: 2 }))).toBe(false);
    expect(mercySaves(ask({ hearts: 3 }))).toBe(false);
    expect(mercySaves(ask({ invincible: true }))).toBe(false);
    expect(mercySaves(ask({ fighting: false }))).toBe(false);
    expect(mercySaves(ask({ hp: 0 }))).toBe(false);
  });

  it('once a fight: a second would-be knock-out in the same fight is a knock-out', () => {
    expect(mercySaves(ask({ usedThisFight: true }))).toBe(false);
  });

  it('no help on top of help: not in a fight where the video revive refilled her hearts', () => {
    expect(mercySaves(ask({ revivedThisFight: true }))).toBe(false);
  });

  it('a safe blink longer than a plain hit gives, and a reel long enough to land a throw', () => {
    expect(MERCY.safeMs).toBeGreaterThan(1500);
    expect(MERCY.staggerMs).toBeGreaterThanOrEqual(1000);
  });

  it('the nearly-beaten look shows at or under a quarter, only while he fights and still has health', () => {
    expect(FINISH.share).toBe(0.25);
    expect(nearlyBeaten(0.25, true)).toBe(true);
    expect(nearlyBeaten(0.1, true)).toBe(true);
    expect(nearlyBeaten(0.26, true)).toBe(false);
    expect(nearlyBeaten(0.1, false)).toBe(false);
    expect(nearlyBeaten(0, true)).toBe(false);
    expect(bossShare(3, 12)).toBe(0.25);
    expect(bossShare(5, 0)).toBe(0);
  });

  it('coming back after a knock-out: his health never rises; the free retry keeps it, the video takes a head start off', () => {
    for (const [hp, max] of [
      [7, 14],
      [4, 14],
      [1, 14],
      [13, 14],
      [30, 60],
    ] as const) {
      expect(comeBackHp('retry', hp, max)).toBe(hp);
      const revive = comeBackHp('revive', hp, max);
      expect(revive).toBeLessThanOrEqual(hp);
      if (hp > 1) expect(revive).toBeGreaterThanOrEqual(1);
    }
    expect(comeBackHp('revive', 7, 14)).toBe(5);
  });
});

/**
 * A heart model laid over the paper fight (`fightBoss`): the bombs aimed at Granny and the big
 * attacks that land are spread evenly over the fight, and he loses his health evenly over it. Each
 * aimed bomb lands on her with chance `q` (she neither dodged nor shot it down), a landed big attack
 * always. Three hearts; a heart balloon comes as the game's rubber band says (`HEART`) and is caught
 * with chance `CATCH`. A knock-out comes back with full hearts. Every rule plays the same dice, so the
 * only difference between two runs is the mercy (or the old phase reset).
 */
interface Outcome {
  kos: number[];
  regained: number;
}

function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CATCH = 0.6;
type Rule = 'mercy' | 'none' | 'oldReset';

function playHearts(place: string, p: PlayerProfile, q: number, seed: number, rule: Rule): Outcome {
  const f = fightBoss(place, p);
  const phases = bossRowForPlace(place).phases;
  const n = Math.max(1, f.aimedBombs + f.bigLanded);
  const gapMs = f.ms / n;
  const bigEvery = f.bigLanded > 0 ? Math.max(1, Math.round(n / f.bigLanded)) : Infinity;
  const dice = rng(seed);
  const out: Outcome = { kos: [], regained: 0 };
  let hearts = 3;
  let used = false;
  let share = 1;
  let sinceHeal = 0;
  // Each event takes 1/n of his health off after it; the old reset puts some back (capped so it ends).
  for (let i = 0; i < n * 4 && share > 1e-9; i++) {
    sinceHeal += gapMs;
    const every = hearts === 1 ? HEART.lowEveryMs : (HEART.midLowMs + HEART.midHighMs) / 2;
    if (hearts < 3 && sinceHeal >= every) {
      sinceHeal = 0;
      if (dice() < CATCH) hearts++;
    }
    const lands = i % bigEvery === 0 || dice() < q;
    if (lands) {
      const wouldKo = hearts === 1;
      if (wouldKo && rule === 'mercy' && !used && share <= MERCY.bossShare) used = true;
      else if (wouldKo) {
        out.kos.push(share);
        hearts = 3;
        sinceHeal = 0;
        if (rule === 'oldReset') {
          const from = [...phases].reverse().find((ph) => share <= ph.fromShare)?.fromShare ?? 1;
          out.regained += Math.max(0, from - share);
          share = from;
        }
      } else {
        hearts--;
        if (hearts === 1) sinceHeal = HEART.lowEveryMs - HEART.lowFirstMs;
      }
    }
    share = Math.max(0, share - 1 / n);
  }
  return out;
}

const RUNS = 120;
const Q = { skilled: 0.25, spam: 0.4 } as const;

function tally(rule: Rule, p: PlayerProfile, q: number) {
  let fights = 0;
  let near = 0;
  let above = 0;
  let withKo = 0;
  let firstNear = 0;
  let regained = 0;
  PLACES.forEach((place, w) => {
    for (let r = 0; r < RUNS; r++) {
      const o = playHearts(place, p, q, w * 10007 + r * 31 + 1, rule);
      fights++;
      if (o.kos.length > 0) withKo++;
      if ((o.kos[0] ?? 1) <= MERCY.bossShare) firstNear++;
      near += o.kos.filter((s) => s <= MERCY.bossShare).length;
      above += o.kos.filter((s) => s > MERCY.bossShare).length;
      regained += o.regained;
    }
  });
  return { fights, near, above, withKo, firstNear, regained };
}

describe('the boss mercy against the fight model: it changes knock-outs only near the end', () => {
  for (const [name, p, q] of [
    ['skilled', SKILLED, Q.skilled],
    ['tap-spammer', TAP_SPAMMER, Q.spam],
  ] as const) {
    it(`${name}: knock-outs above a quarter are untouched, the confusing near-the-end one is mostly gone, some remain`, () => {
      const none = tally('none', p, q);
      const mercy = tally('mercy', p, q);
      // Above a quarter of his health nothing changes: the mercy has not fired yet when those happen.
      expect(mercy.above).toBe(none.above);
      // Near the end knock-outs fall; a second one in the same fight still lands.
      expect(mercy.near).toBeLessThan(none.near);
      // The confusing case: a fight whose first knock-out comes with him on his last legs.
      expect(mercy.firstNear).toBeLessThan(none.firstNear * 0.5);
      // Still a fight: a weak dodger is knocked out in a fair share of fights.
      if (name === 'tap-spammer') expect(mercy.withKo / mercy.fights).toBeGreaterThan(0.2);
      report(
        `${name}: KO with him at 25% or less ${none.near} -> ${mercy.near}; KO above 25% ${none.above} -> ${mercy.above}; ` +
          `fights whose first KO is near the end ${none.firstNear} -> ${mercy.firstNear}; ` +
          `fights with a KO ${pct(none.withKo, none.fights)} -> ${pct(mercy.withKo, mercy.fights)} (of ${none.fights})`,
      );
    }, 30000);
  }

  it('the old retry put back health she had taken off; keeping it gives none back', () => {
    const old = tally('oldReset', TAP_SPAMMER, Q.spam);
    const now = tally('none', TAP_SPAMMER, Q.spam);
    expect(old.regained).toBeGreaterThan(0);
    expect(now.regained).toBe(0);
    expect(now.near + now.above).toBeLessThanOrEqual(old.near + old.above);
    report(
      `tap-spammer: old phase reset gave back ${(old.regained / old.fights).toFixed(2)} of a health bar a fight; ` +
        `KOs ${old.near + old.above} -> ${now.near + now.above}`,
    );
  }, 30000);
});

const pct = (a: number, b: number): string => `${((100 * a) / b).toFixed(1)}%`;
/** The numbers for the report: written to a file named by MERCY_REPORT, when it is set. */
function report(line: string): void {
  const file = process.env['MERCY_REPORT'];
  if (file) appendFileSync(file, `${line}\n`);
}
