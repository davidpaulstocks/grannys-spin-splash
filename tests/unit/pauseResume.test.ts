import { describe, expect, it } from 'vitest';

import {
  CLICK_RESUME_DELAY_MS,
  clickResumes,
  focusResumes,
  reenterResumes,
} from '../../src/scenes/pauseResumeRules';
import { notePauseCause, takePauseCause } from '../../src/systems/pauseCause';

describe('what resumes the pause screen', () => {
  it('a click resumes after 300 ms, a tap after 400, never the press that paused', () => {
    expect(clickResumes(CLICK_RESUME_DELAY_MS.mouse - 1, false)).toBe(false);
    expect(clickResumes(CLICK_RESUME_DELAY_MS.mouse, false)).toBe(true);
    expect(clickResumes(CLICK_RESUME_DELAY_MS.mouse, true)).toBe(false);
    expect(clickResumes(CLICK_RESUME_DELAY_MS.touch, true)).toBe(true);
  });
  it('regaining focus resumes only a pause that losing it caused', () => {
    expect(focusResumes('away')).toBe(true);
    expect(focusResumes('player')).toBe(false);
  });
  it('the pointer coming back resumes after leaving during the pause, or an away pause', () => {
    expect(reenterResumes('player', false)).toBe(false);
    expect(reenterResumes('player', true)).toBe(true);
    expect(reenterResumes('away', false)).toBe(true);
  });
});

describe('the pause cause', () => {
  it('is read once, however long the screen takes to open', () => {
    notePauseCause('away');
    expect(takePauseCause()).toBe('away');
    expect(takePauseCause()).toBe('player');
  });
  it('a player pause replaces a note left by a window loss that opened nothing', () => {
    notePauseCause('away');
    notePauseCause('player');
    expect(takePauseCause()).toBe('player');
  });
});
