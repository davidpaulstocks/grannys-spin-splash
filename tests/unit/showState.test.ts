import { beforeEach, describe, expect, it, vi } from 'vitest';

const poki = vi.hoisted(() => ({ gameplayStart: vi.fn(), gameplayStop: vi.fn() }));
vi.mock('../../src/poki', () => poki);

const { isPlaying, newShowState, startPlay, stopPlay } =
  await import('../../src/scenes/show/showState');

beforeEach(() => {
  poki.gameplayStart.mockClear();
  poki.gameplayStop.mockClear();
});

describe("the Show's Poki events", () => {
  it('never starts twice or stops twice in a row, and never stops what has not begun', () => {
    const state = newShowState();
    stopPlay(state);
    expect(poki.gameplayStop).not.toHaveBeenCalled();
    startPlay(state);
    startPlay(state);
    expect(poki.gameplayStart).toHaveBeenCalledTimes(1);
    stopPlay(state);
    stopPlay(state);
    expect(poki.gameplayStop).toHaveBeenCalledTimes(1);
    startPlay(state);
    expect(poki.gameplayStart).toHaveBeenCalledTimes(2);
  });
});

describe('when the water is live', () => {
  it('only after GO and only in an act, a wave or the finale Frenzy', () => {
    const state = newShowState();
    expect(isPlaying(state)).toBe(false);
    state.started = true;
    for (const phase of ['play', 'wave', 'frenzy'] as const) {
      state.phase = phase;
      expect(isPlaying(state)).toBe(true);
    }
    for (const phase of ['finish', 'dried', 'card'] as const) {
      state.phase = phase;
      expect(isPlaying(state)).toBe(false);
    }
  });
});
