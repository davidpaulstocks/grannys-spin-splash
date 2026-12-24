import { describe, expect, it } from 'vitest';

import {
  launcherPictureAwaited,
  wearsNewArt,
} from '../../src/scenes/carnival/launchers/art/launcherLook';
import { CARNIVAL_LADDER } from '../../src/scenes/carnival/launchers/catalogRules';
import { FALLBACK_LAUNCHER, pictureChoice } from '../../src/scenes/carnival/shop/nextPictureRules';

describe('the next launcher ring is never blank', () => {
  it('shows the stand-in and asks for its own picture while nothing is loaded, for every launcher', () => {
    for (const id of CARNIVAL_LADDER) {
      const c = pictureChoice(id, () => false);
      expect(c).toEqual({ key: FALLBACK_LAUNCHER, fetch: true, standIn: true });
    }
  });

  it('shows its own picture once loaded', () => {
    for (const id of CARNIVAL_LADDER) {
      const own = launcherPictureAwaited(id);
      const c = pictureChoice(id, (k) => k === own);
      expect(c).toEqual({ key: own, fetch: false, standIn: false });
    }
  });

  it('never shows the old side picture for a launcher with new art', () => {
    const id = CARNIVAL_LADDER.find((l) => wearsNewArt(l)) as string;
    const own = launcherPictureAwaited(id);
    const c = pictureChoice(id, (k) => k !== own);
    expect(c.standIn).toBe(true);
  });
});
