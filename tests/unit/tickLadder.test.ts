import { describe, expect, it } from 'vitest';

import { isInScale, pitchClass } from '../../src/audio/orchestra/theory';
import { SCORES, resolveScore } from '../../src/audio/scores';
import {
  DOWN_STEPS,
  landingChord,
  landingNote,
  tickLadder,
} from '../../src/scenes/carnival/reward/sound/tickLadder';

/** A spin's pegs: 18 a second at first, one every 350 ms at the end. */
const SPIN: number[] = [];
for (let t = 0, gap = 55; t < 2000; t += gap, gap = Math.min(350, gap * 1.12)) SPIN.push(t);

describe('the tick ladder, over every world', () => {
  it.each(SCORES.map((s) => [s.id, s] as const))('%s', (_id, { tonic, mode }) => {
    const ticks = tickLadder(SPIN, tonic, mode);
    const home = pitchClass(tonic);
    expect(ticks.map((t) => t.atMs)).toEqual(SPIN);
    for (const t of ticks) {
      expect(isInScale(t.midi, home, mode)).toBe(true);
      expect(t.midi % 12).not.toBe(home);
    }
    const midi = ticks.map((t) => t.midi);
    const climb = midi.slice(0, -DOWN_STEPS);
    climb.slice(1).forEach((m, i) => expect(m).toBeGreaterThanOrEqual(climb[i] ?? 0));
    expect((climb.at(-1) ?? 0) - (climb[0] ?? 0)).toBeGreaterThanOrEqual(12);
    const down = midi.slice(-DOWN_STEPS);
    down.slice(1).forEach((m, i) => expect(m).toBeLessThan(down[i] ?? 0));
    // One short of home: the home note is the next one down the five-note scale.
    expect((down.at(-1) ?? 0) - (landingNote(4, tonic, mode) ?? 0)).toBeLessThanOrEqual(4);
    expect(down.at(-1)).toBeGreaterThan(landingNote(4, tonic, mode));
  });
});

describe('the ladder’s shape', () => {
  it('is louder as the wheel slows, and copes with a hurried wheel or none', () => {
    const l = tickLadder(SPIN, 'C', 'major').map((t) => t.level);
    expect(l[1]).toBeLessThan(l.at(-1) ?? 0);
    expect(tickLadder([0, 350, 700], 'C', 'major').at(-1)?.level).toBeCloseTo(1);
    // Two pegs left: the last two steps down, 3 and 2.
    expect(tickLadder([-50, 40, 300], 'C', 'major').map((t) => t.midi)).toEqual([88, 86]);
    expect(tickLadder([], 'C', 'major')).toEqual([]);
  });
});

describe('the landing', () => {
  it('is the home chord of the world it lands on', () => {
    for (const s of SCORES) {
      const { tonic, mode } = resolveScore(s.id);
      const chord = landingChord(tonic, mode);
      const home = pitchClass(tonic);
      expect((chord[0] ?? 0) % 12).toBe(home);
      expect((chord.at(-1) ?? 0) % 12).toBe(home);
      for (const m of chord) expect(isInScale(m, home, mode)).toBe(true);
    }
  });

  it('is climbed by the Big Win: do, mi, sol, do', () => {
    expect(([1, 2, 3, 4] as const).map((n) => landingNote(n, 'C', 'major'))).toEqual([
      72, 76, 79, 84,
    ]);
  });
});
