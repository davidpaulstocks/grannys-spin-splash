import { describe, expect, it } from 'vitest';

import { isStuck, rescueDue, RESCUE_AFTER_MS } from '../../src/systems/pauseWatchdog';

describe('the pause watchdog', () => {
  it('only a paused play scene with no pause screen on a visible page is stuck', () => {
    expect(isStuck({ scenePaused: true, pauseScreenUp: false, pageHidden: false })).toBe(true);
    expect(isStuck({ scenePaused: true, pauseScreenUp: true, pageHidden: false })).toBe(false);
    expect(isStuck({ scenePaused: true, pauseScreenUp: false, pageHidden: true })).toBe(false);
    expect(isStuck({ scenePaused: false, pauseScreenUp: false, pageHidden: false })).toBe(false);
  });
  it('resumes once it has lasted long enough', () => {
    expect(rescueDue(RESCUE_AFTER_MS - 1)).toBe(false);
    expect(rescueDue(RESCUE_AFTER_MS)).toBe(true);
  });
});
