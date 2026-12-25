import { describe, expect, it } from 'vitest';

import { BUZZ, COMBO_TIERS, FINISH_BLOW, POP_SONG } from '../../src/scenes/carnival/feel/feel.data';
import {
  BuzzGate,
  VoiceGate,
  chargeGapMs,
  finishHold,
  homeRun,
  leanScroll,
  pentaScale,
  popBuzz,
  popGain,
  popMidi,
  tierAt,
} from '../../src/scenes/carnival/feel/feelRules';

describe('feel: the pops sing the key', () => {
  it('builds a major pentatonic for bright modes and a minor one for dark', () => {
    expect(pentaScale('C', 'major', 6, 60)).toEqual([60, 62, 64, 67, 69, 72]);
    expect(pentaScale('A', 'minor', 5, 60)).toEqual([69, 72, 74, 76, 79]);
    expect(pentaScale('G', 'mixolydian', 1, 67)).toEqual([67]);
  });

  it('every note is in the key and the run climbs', () => {
    const s = pentaScale('D', 'dorian', POP_SONG.climb, POP_SONG.floor);
    for (let i = 1; i < s.length; i++) expect(s[i] ?? 0).toBeGreaterThan(s[i - 1] ?? 0);
    expect((s[0] ?? 0) % 12).toBe(2);
    expect((s[5] ?? 0) - (s[0] ?? 0)).toBe(12);
  });

  it('chain 1..10 climbs the scale, then starts again at the bottom', () => {
    const s = pentaScale('C', 'major', 10, 60);
    const notes = Array.from({ length: 11 }, (_, i) => popMidi(s, i + 1));
    expect(notes.slice(0, 10)).toEqual(s);
    expect(notes[10]).toBe(s[0]);
    expect(popMidi(s, 0)).toBe(s[0]);
  });

  it('gets a little louder with the chain, never past the cap', () => {
    expect(popGain(1)).toBe(POP_SONG.gain);
    expect(popGain(4)).toBeGreaterThan(popGain(2));
    expect(popGain(200)).toBe(POP_SONG.gainMax);
  });

  it('home run is root, third, fifth and up an octave', () => {
    expect(homeRun('C', 'major', 5, 60)).toEqual([60, 64, 67, 72, 76]);
    expect(homeRun('A', 'minor', 4, 60)).toEqual([69, 72, 76, 81]);
  });
});

describe('feel: the voice gate keeps pops from clumping', () => {
  it('never more than three ringing, never two within the gap', () => {
    const g = new VoiceGate(3, 70, 360);
    expect(g.take(0)).toBe(true);
    expect(g.take(30)).toBe(false);
    expect(g.take(80)).toBe(true);
    expect(g.take(160)).toBe(true);
    expect(g.take(240)).toBe(false);
    expect(g.ringing(240)).toBe(3);
    expect(g.take(370)).toBe(true);
  });

  it('a blast of ten pops in one frame sounds one note', () => {
    const g = new VoiceGate();
    let n = 0;
    for (let i = 0; i < 10; i++) if (g.take(1000)) n++;
    expect(n).toBe(1);
  });
});

describe('feel: the buzz', () => {
  it('ticks on a pop, firmer in a combo, a pattern in a long one', () => {
    expect(popBuzz(1)).toBe(BUZZ.pop);
    expect(popBuzz(BUZZ.chainFrom)).toBe(BUZZ.chain);
    expect(popBuzz(BUZZ.burstFrom + 4)).toEqual(BUZZ.burst);
  });

  it('the charge rumble tightens as the pressure builds', () => {
    expect(chargeGapMs(0)).toBe(BUZZ.chargeGapEmptyMs);
    expect(chargeGapMs(1)).toBe(BUZZ.chargeGapFullMs);
    expect(chargeGapMs(0.5)).toBeLessThan(chargeGapMs(0.2));
    expect(chargeGapMs(9)).toBe(BUZZ.chargeGapFullMs);
  });

  it('gates buzzes apart', () => {
    const g = new BuzzGate(45);
    expect(g.take(0)).toBe(true);
    expect(g.take(20)).toBe(false);
    expect(g.take(50)).toBe(true);
    expect(g.take(51, 0)).toBe(true);
  });
});

describe('feel: combo steps', () => {
  it('three steps at 5, 10 and 20, each bigger than the last', () => {
    expect(COMBO_TIERS.map((t) => t.at)).toEqual([5, 10, 20]);
    expect(tierAt(5)?.tier).toBe(1);
    expect(tierAt(10)?.tier).toBe(2);
    expect(tierAt(20)?.tier).toBe(3);
    expect(tierAt(6)).toBeNull();
    for (let i = 1; i < COMBO_TIERS.length; i++) {
      const a = COMBO_TIERS[i - 1] ?? 0;
      const b = COMBO_TIERS[i] ?? 0;
      expect(b.hitStopMs).toBeGreaterThanOrEqual(a.hitStopMs);
      expect(b.coins).toBeGreaterThanOrEqual(a.coins);
      expect(b.ring).toBeGreaterThan(a.ring);
    }
    expect(tierAt(10)?.hitStopMs).toBe(40);
    expect(tierAt(20)?.hitStopMs).toBe(80);
    expect(tierAt(20)?.zoom && tierAt(20)?.edgeGlow).toBe(true);
    expect(tierAt(5)?.zoom || tierAt(10)?.zoom).toBe(false);
  });
});

describe('feel: the boss finishing blow', () => {
  it('a short freeze, then slow motion, none of it on a slow phone', () => {
    expect(finishHold(0, false, 140, 400)).toEqual({ freezeMs: 140, slowMs: 400 });
    expect(finishHold(16, false, 140, 400)).toEqual({ freezeMs: 124, slowMs: 400 });
    expect(finishHold(0, true, 140, 400)).toEqual({ freezeMs: 140, slowMs: 0 });
    expect(FINISH_BLOW.freezeMs).toBeGreaterThanOrEqual(100);
    expect(FINISH_BLOW.freezeMs).toBeLessThanOrEqual(150);
  });

  it('adds no more than 0.7 s to the defeat (real time against its old 260 ms hold and 300 ms slow-mo)', () => {
    const slowScale = 0.3;
    const oldReal = 260 + 300;
    const oldWorld = 300 * slowScale;
    const newReal = FINISH_BLOW.freezeMs + FINISH_BLOW.slowMs;
    const newWorld = FINISH_BLOW.slowMs * slowScale;
    const added = newReal - newWorld - (oldReal - oldWorld);
    expect(added).toBeLessThanOrEqual(700);
  });

  it('the lean moves the view centre part of the way toward the point', () => {
    const s = leanScroll(0, 0, 1000, 600, 800, 100, 0.5);
    expect(s).toEqual({ x: 150, y: -100 });
    expect(leanScroll(10, 20, 100, 100, 60, 70, 0)).toEqual({ x: 10, y: 20 });
  });
});
