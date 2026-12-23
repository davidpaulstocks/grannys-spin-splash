import { describe, expect, it } from 'vitest';

import { spendCues } from '../../src/scenes/carnival/unlock/spendCues';
import { voiceSpendCues } from '../../src/scenes/carnival/unlock/spend/spendSound';
import { SPEND_SOUND } from '../../src/scenes/carnival/unlock/spend/spendSound.data';
import {
  coinTickMidi,
  kaChingMidi,
  kaChingThumps,
  tickDue,
} from '../../src/scenes/carnival/unlock/spend/spendSoundRules';

describe('the splurge sounds: the rules', () => {
  it('rings the till lower the bigger the price: C6, then C5 from a million, C4 from a billion', () => {
    expect(kaChingMidi(950)).toBe(84);
    expect(kaChingMidi(999_999)).toBe(84);
    expect(kaChingMidi(1_000_000)).toBe(72);
    expect(kaChingMidi(2_400_000)).toBe(72);
    expect(kaChingMidi(1_000_000_000)).toBe(60);
    expect(kaChingMidi(3e12)).toBe(60);
  });

  it('puts a soft thump under the till from a million', () => {
    expect(kaChingThumps(12_000)).toBe(false);
    expect(kaChingThumps(1_200_000)).toBe(true);
  });

  it('climbs the band scale one piece at a time and holds on its top', () => {
    const scale = [72, 74, 76, 77, 79];
    expect(coinTickMidi(0, scale)).toBe(72);
    expect(coinTickMidi(2, scale)).toBe(76);
    expect(coinTickMidi(40, scale)).toBe(79);
    expect(coinTickMidi(-3, scale)).toBe(72);
    expect(coinTickMidi(1, [])).toBeNull();
  });

  it('never ticks closer than 35 ms', () => {
    expect(SPEND_SOUND.coinGapMs).toBe(35);
    expect(tickDue(Number.NEGATIVE_INFINITY, 0)).toBe(true);
    expect(tickDue(100, 120)).toBe(false);
    expect(tickDue(100, 135)).toBe(true);
  });

  it('keeps every gain under the band (0.2 or less)', () => {
    for (const [k, v] of Object.entries(SPEND_SOUND))
      if (k.endsWith('Gain')) expect(v as number).toBeLessThanOrEqual(0.2);
  });
});

describe('the splurge sounds: the seam', () => {
  it('fills the silent hooks, counts each call, throws nothing with no sound, and puts them back', () => {
    const before = { ...spendCues };
    const heard: string[] = [];
    const quiet = voiceSpendCues((c) => heard.push(c));
    expect(spendCues.open).not.toBe(before.open);
    spendCues.open(2_400_000, 3, { x: 10, y: 20 });
    for (let i = 0; i < 4; i++) spendCues.coin(i, 4);
    spendCues.drain(440);
    spendCues.paid();
    spendCues.burst();
    expect(heard).toEqual(['open', 'coin', 'coin', 'coin', 'coin', 'drain', 'paid', 'burst']);
    quiet();
    expect(spendCues.open).toBe(before.open);
    expect(spendCues.coin).toBe(before.coin);
    expect(spendCues.burst).toBe(before.burst);
  });
});
