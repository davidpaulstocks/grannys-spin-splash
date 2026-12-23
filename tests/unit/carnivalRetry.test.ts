import { describe, expect, it } from 'vitest';

import { WAVES_PER_ROUND } from '../../src/scenes/carnival/carnival.data';
import { newCarnivalState, startNextRound } from '../../src/scenes/carnival/carnivalState';
import { WaveDirector } from '../../src/scenes/carnival/waveDirector';

describe('a lost boss is tried again, not made harder', () => {
  it('the round counter climbs only after a win, and the round losses are cleared', () => {
    const s = newCarnivalState();
    s.roundLost = 300;
    startNextRound(s, true);
    expect(s.round).toBe(0);
    expect(s.roundLost).toBe(0);
    startNextRound(s);
    expect(s.round).toBe(1);
  });

  it("the director goes back to the round's last wave, so the boss comes again soon", () => {
    const d = new WaveDirector(() => 0.5, 'jungle');
    for (let i = 1; i < WAVES_PER_ROUND; i++) d.nextRound();
    expect(d.wave).toBe(WAVES_PER_ROUND);
    d.retryRound();
    expect(d.wave).toBe(WAVES_PER_ROUND);
    expect(d.phase).toBe('waves');
    d.nextRound();
    d.retryRound();
    expect(d.wave).toBe(WAVES_PER_ROUND * 2);
  });
});

describe('a boss that keeps getting away gets gentler', () => {
  it('a quarter fewer hit points a try, never under half', async () => {
    const { bossHp } = await import('../../src/scenes/carnival/bossRules');
    const row = { hp: 24 } as Parameters<typeof bossHp>[0];
    expect(bossHp(row, 0)).toBe(24);
    expect(bossHp(row, 0, 1)).toBe(18);
    expect(bossHp(row, 0, 2)).toBe(12);
    expect(bossHp(row, 0, 5)).toBe(12);
  });
});

describe('an ignored boss cannot empty the bank', () => {
  it('a round loses at most a quarter of the counter', async () => {
    const { cappedLoss } = await import('../../src/scenes/carnival/missileRules');
    expect(cappedLoss(30, 1000, 0, 0.25)).toBe(30);
    expect(cappedLoss(30, 760, 240, 0.25)).toBe(10);
    expect(cappedLoss(30, 750, 250, 0.25)).toBe(0);
  });
});
