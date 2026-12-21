import { beforeEach, describe, expect, it } from 'vitest';

import {
  BLOCKED_DEFAULTS,
  installTouchGuards,
  resetTouchGuardsForTest,
  type GuardTarget,
} from '../../src/systems/touchGuards';

function fakePage(): { target: GuardTarget; fire: (type: string) => boolean } {
  const listeners = new Map<string, (event: Event) => void>();
  return {
    target: { addEventListener: (type, listener) => void listeners.set(type, listener) },
    fire: (type) => {
      let prevented = false;
      listeners.get(type)?.({ preventDefault: () => (prevented = true) } as unknown as Event);
      return prevented;
    },
  };
}

describe('touch guards', () => {
  beforeEach(resetTouchGuardsForTest);

  it('cancels a long press menu, a pinch, a drag ghost and a selection', () => {
    const page = fakePage();
    expect(installTouchGuards(page.target)).toBe(BLOCKED_DEFAULTS.length);
    for (const type of ['contextmenu', 'gesturestart', 'dragstart', 'selectstart']) {
      expect(page.fire(type)).toBe(true);
    }
  });

  it('installs once', () => {
    const page = fakePage();
    installTouchGuards(page.target);
    expect(installTouchGuards(page.target)).toBe(0);
  });
});
