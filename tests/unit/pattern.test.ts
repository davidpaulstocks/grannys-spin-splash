import { describe, expect, it } from 'vitest';

import { compileBar, thinToBeats } from '../../src/audio/orchestra/pattern';

describe('pattern notation', () => {
  it('spreads tokens evenly across sixteen steps', () => {
    expect(compileBar('r t f o').map((e) => e.step)).toEqual([0, 4, 8, 12]);
    expect(compileBar('r . . . . . . t').map((e) => e.step)).toEqual([0, 14]);
  });

  it('rejects bars that do not divide evenly, and unknown tokens', () => {
    expect(() => compileBar('r t f')).toThrow();
    expect(() => compileBar('r q f o')).toThrow();
  });

  it('reads tone roles', () => {
    const [stack, window, bass, degree, hit] = compileBar('f c z 5 x . . .');
    expect(stack).toMatchObject({ kind: 'stack', index: 2 });
    expect(window).toMatchObject({ kind: 'window', index: 2 });
    expect(bass).toMatchObject({ kind: 'bass' });
    expect(degree).toMatchObject({ kind: 'degree', index: 5 });
    expect(hit).toMatchObject({ kind: 'hit' });
  });

  it('applies octave marks and dynamics', () => {
    const [up, down, accent, ghost] = compileBar("r'' t, f! o?");
    expect(up?.transpose).toBe(24);
    expect(down?.transpose).toBe(-12);
    expect(accent?.velocity).toBeGreaterThan(1);
    expect(ghost?.velocity).toBeLessThan(1);
  });

  it('extends a note across holds', () => {
    const [first, second] = compileBar('r - - t');
    expect(first?.lengthSteps).toBe(12);
    expect(second?.lengthSteps).toBe(4);
  });

  it('sounds joined tones together', () => {
    const events = compileBar('a+c - . .');
    expect(events).toHaveLength(2);
    expect(events.every((e) => e.step === 0 && e.lengthSteps === 8)).toBe(true);
  });

  it('thins a part to its on-beat outline', () => {
    const thinned = thinToBeats(compileBar('r t f o r t f o'));
    expect(thinned.map((e) => e.step)).toEqual([0, 4, 8, 12]);
    expect(thinned.every((e) => e.lengthSteps >= 4)).toBe(true);
  });
});

describe('pattern notation in a twelve-step bar', () => {
  it('accepts 1, 2, 3, 4, 6 and 12 tokens', () => {
    const bars = ['r', 'r t', 'r t f', 'r t f o', 'r t f o r t', 'r t f o r t f o r t f o'];
    for (const bar of bars) expect(() => compileBar(bar, 12)).not.toThrow();
    expect(compileBar('r t f', 12).map((e) => e.step)).toEqual([0, 4, 8]);
    expect(compileBar('r . . . . . t . . . . .', 12).map((e) => e.step)).toEqual([0, 6]);
  });

  it('rejects 5, 8, 9 and 16 tokens, which do not divide twelve', () => {
    expect(() => compileBar('r t f o r', 12)).toThrow();
    expect(() => compileBar('r t f o r t f o', 12)).toThrow();
    expect(() => compileBar('r t f o r t f o r', 12)).toThrow();
    expect(() => compileBar('r t f o r t f o r t f o r t f o', 12)).toThrow();
  });

  it('still rejects 3 tokens and unknown tokens in a sixteen-step bar, and malformed tokens in twelve', () => {
    expect(() => compileBar('r t f')).toThrow();
    expect(() => compileBar('r q f', 12)).toThrow();
  });

  it('holds length in steps of the bar it was written for', () => {
    const [first] = compileBar('r - -', 12);
    expect(first?.lengthSteps).toBe(12);
  });

  it('thins to the beat of the grid: every fourth step, or every sixth in 6/8', () => {
    const bar = compileBar('r t f o r t f o r t f o', 12);
    expect(thinToBeats(bar, 4).map((e) => e.step)).toEqual([0, 4, 8]);
    expect(thinToBeats(bar, 6).map((e) => e.step)).toEqual([0, 6]);
    expect(thinToBeats(bar, 6).every((e) => e.lengthSteps >= 6)).toBe(true);
  });
});
