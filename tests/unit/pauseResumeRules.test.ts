import { describe, expect, it } from 'vitest';

import { awayAutoResumes } from '../../src/scenes/pauseResumeRules';

describe('an away pause resumes by itself', () => {
  it('after a second of the page being visible', () => {
    expect(awayAutoResumes('away', 999)).toBe(false);
    expect(awayAutoResumes('away', 1000)).toBe(true);
  });
  it('never for a pause the player made', () => {
    expect(awayAutoResumes('player', 60000)).toBe(false);
  });
});
