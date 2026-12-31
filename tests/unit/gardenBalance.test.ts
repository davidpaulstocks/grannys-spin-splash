/** The Garden's balance on paper (docs/GARDEN_BALANCE_2026-12-29.md, and the calm Garden's docs/GARDEN_CALM_2026-12-29.md): length, padlock cadence, boss fight and jeopardy per player profile. The hearts-lost column assumes a per-bomb hurt chance per profile, not a measurement. */
import { expect, it } from 'vitest';
import { CASUAL_PULL } from '../../src/dev/sessionModel';
import {
  fightBoss,
  CHILD_LOB,
  CASUAL_LOB,
  SKILLED,
  type PlayerProfile,
} from '../../src/scenes/carnival/skill/bossFightModel';
import { paceTimeline } from '../../src/scenes/carnival/waves/paceTimeline';
import { afterBossS } from '../../src/dev/sessionModel';

import { resetGardenLen } from '../../src/scenes/carnival/gardenlen/gardenLen';
// The Garden's length is dealt (quick or long) in a plain build: these tests describe the long Garden, so say so.
resetGardenLen('long');
const SLOPPYLOB: PlayerProfile = {
  name: 'sloppy-lob',
  everyMs: 2200,
  pulls: false,
  power: 0,
  perfectShare: 0,
  accuracy: 0.4,
  weakShare: 0.45,
};
// [name, wave clear lag ms, fight profile, weight, P(an aimed bomb hurts), P(first-pop delay s)]
const rows: [string, number, PlayerProfile, number, number][] = [
  ['sloppy-thumb', 14000, SLOPPYLOB, 0.2, 0.5],
  ['child', 10000, CHILD_LOB, 0.2, 0.35],
  ['casual', 8000, CASUAL_LOB, 0.35, 0.22],
  ['casual-pull', 6500, CASUAL_PULL, 0.15, 0.15],
  ['keen', 4000, SKILLED, 0.08, 0.05],
  ['expert', 2200, SKILLED, 0.02, 0.02],
];
function binomGE(n: number, p: number, k: number) {
  let s = 0;
  for (let i = k; i <= n; i++) {
    let c = 1;
    for (let j = 0; j < i; j++) c = (c * (n - j)) / (j + 1);
    s += c * p ** i * (1 - p) ** (n - i);
  }
  return s;
}
it('gb', () => {
  const out: Record<string, string | number>[] = [];
  const totals: [number, number][] = [];
  let koW = 0,
    hurtW = 0;
  for (const [n, lag, p, w, pHurt] of rows) {
    const t = paceTimeline('garden', 1, lag);
    const f = fightBoss('garden', p);
    const total = t.bossStartMs / 1000 + f.ms / 1000 + afterBossS();
    const heartsLost = f.aimedBombs * pHurt;
    const ko = binomGE(f.aimedBombs, pHurt, 3);
    expect(t.firstPadlockMs / 1000, n).toBeLessThanOrEqual(46);
    expect(total, n).toBeGreaterThan(140);
    expect(total, n).toBeLessThan(250);
    // Since scarebig 2026-12-31 a strong player can finish him before his first aimed bomb.
    if (p !== SKILLED) expect(f.aimedBombs, n).toBeGreaterThan(0);
    out.push({
      n,
      firstPop: '~1.5',
      firstPadlock: (t.firstPadlockMs / 1000).toFixed(1),
      boss: (t.bossStartMs / 1000).toFixed(1),
      fight: (f.ms / 1000).toFixed(1),
      aimed: f.aimedBombs,
      heartsLost: heartsLost.toFixed(2),
      pKO: (ko * 100).toFixed(0) + '%',
      total: total.toFixed(0),
    });
    totals.push([total, w]);
    koW += ko * w;
    hurtW += heartsLost * w;
  }
  console.table(out);
  expect(1 - koW * koW).toBeGreaterThanOrEqual(0.85);
  expect(koW).toBeGreaterThan(0);
  const fin = (T: number) => {
    let s = 0;
    for (const [tot, w] of totals) {
      /* uniform +-25% */ const lo = tot * 0.75,
        hi = tot * 1.25;
      s += w * Math.max(0, Math.min(1, (T - lo) / (hi - lo)));
    }
    return (s * 100).toFixed(0) + '%';
  };
  console.log(
    'finish by 60/120/180/240 s (of a player who stays):',
    fin(60),
    fin(120),
    fin(180),
    fin(240),
    '| mean hearts lost',
    hurtW.toFixed(2),
    '| KO per attempt',
    (koW * 100).toFixed(1) + '%',
  );
  const one = 1 - koW,
    two = 1 - koW * koW;
  console.log(
    'beat on 1st attempt',
    (one * 100).toFixed(0),
    '% within 2',
    (two * 100).toFixed(0),
    '%',
  );
});
