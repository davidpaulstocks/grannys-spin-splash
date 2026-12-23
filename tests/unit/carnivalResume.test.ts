import { describe, expect, it } from 'vitest';

import { isFirstLaunch, resumePlace } from '../../src/scenes/carnival/resume';
import { recordShow } from '../../src/systems/Journey';
import { SaveManager } from '../../src/systems/SaveManager';

const DEFAULT_SAVE = new SaveManager().load();

describe('carnival resume', () => {
  it('a fresh save starts at the Garden and teaches', () => {
    expect(resumePlace(DEFAULT_SAVE)).toBe('garden');
    expect(isFirstLaunch(DEFAULT_SAVE)).toBe(true);
  });
  it('a freed world moves the next launch on and stops the teaching', () => {
    const s = recordShow(DEFAULT_SAVE, 'garden', 3, 0).save;
    expect(isFirstLaunch(s)).toBe(false);
    expect(resumePlace(s)).not.toBe('garden');
  });
});
