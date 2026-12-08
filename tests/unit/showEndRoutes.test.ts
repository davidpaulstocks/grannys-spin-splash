import { describe, expect, it, vi } from 'vitest';

import { endRoutes } from '../../src/scenes/show/showEndRoutes';

/** The end card's play button: where it goes for a show with these results. */
function playGoes(passed: boolean, over: Partial<Parameters<typeof endRoutes>[0]> = {}) {
  const goTo = vi.fn();
  endRoutes({
    goTo,
    worldId: 'workshop',
    stars: passed ? 3 : 2,
    passed,
    newStars: 1,
    restored: false,
    opened: null,
    dry: true,
    ...over,
  }).onPlay();
  return goTo.mock.calls[0] as unknown[];
}

describe('where an end card goes on', () => {
  it('replays the same place after an "Almost!", whatever stars it earned', () => {
    expect(playGoes(false)).toEqual(['ShowScene', 'workshop']);
    expect(playGoes(false, { stars: 0 })).toEqual(['ShowScene', 'workshop']);
  });

  it('goes to the map when the place is passed, with what it opened', () => {
    const call = playGoes(true, { restored: true, opened: 'toyshop' });
    expect(call[0]).toBe('MapScene');
    expect(call[2]).toMatchObject({
      fromShow: true,
      playedId: 'workshop',
      openedId: 'toyshop',
      restoredId: 'workshop',
    });
  });
});
