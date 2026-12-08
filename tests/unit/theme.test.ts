import { describe, expect, it } from 'vitest';

import { compileBar } from '../../src/audio/orchestra/pattern';
import { GARDEN_SCORE } from '../../src/audio/scores/garden';
import * as theme from '../../src/audio/scores/theme';

const COMPOUND_STEPS = 12;

/** The scale degree a token names, without octave marks. */
function degreeOf(bar: string): string {
  return (bar.trim().split(/\s+/)[0] ?? '').replace(/['!?,]/g, '');
}

describe("Granny's theme", () => {
  const flute = GARDEN_SCORE.seats.find((seat) => seat.id === 'flute');

  it("is exactly the Garden's flute tune and its light version", () => {
    expect(flute).toBeDefined();
    expect(theme.GRANNY_THEME).toEqual(flute?.bars);
    expect(theme.GRANNY_THEME_LIGHT).toEqual(flute?.light);
  });

  it('has a compound version of six tokens a bar that starts each bar on the same degree', () => {
    expect(theme.GRANNY_THEME_COMPOUND).toHaveLength(theme.GRANNY_THEME.length);
    theme.GRANNY_THEME_COMPOUND.forEach((bar, i) => {
      expect(bar.trim().split(/\s+/), `bar ${i}`).toHaveLength(6);
      expect(degreeOf(bar), `bar ${i}`).toBe(degreeOf(theme.GRANNY_THEME[i] ?? ''));
    });
  });

  it('compiles every bar of every export in its metre', () => {
    for (const bars of [
      theme.GRANNY_THEME,
      theme.GRANNY_THEME_LIGHT,
      theme.GRANNY_THEME_THIRD_ABOVE,
    ])
      for (const bar of bars) expect(() => compileBar(bar, 16), bar).not.toThrow();
    for (const bars of [theme.GRANNY_THEME_COMPOUND, theme.GRANNY_THEME_COMPOUND_LIGHT])
      for (const bar of bars) expect(() => compileBar(bar, COMPOUND_STEPS), bar).not.toThrow();
  });

  it('has a third-above harmony of eight bars of eight tokens', () => {
    expect(theme.GRANNY_THEME_THIRD_ABOVE).toHaveLength(8);
    for (const bar of theme.GRANNY_THEME_THIRD_ABOVE)
      expect(bar.trim().split(/\s+/)).toHaveLength(8);
  });
});
