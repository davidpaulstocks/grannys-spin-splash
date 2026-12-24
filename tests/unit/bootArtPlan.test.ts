import { describe, expect, it } from 'vitest';

import { bootArtPlan } from '../../src/systems/leanBoot';

describe('what the boot scene loads before the first frame', () => {
  it('loads everything for a launch into the menus or the gigs', () => {
    expect(bootArtPlan(false)).toEqual({
      worldThumbs: true,
      grannyFronts: true,
      allInstruments: true,
      titleArt: true,
      audioAfterArt: false,
      grannyPoses: true,
      gigVisitors: true,
      pauseButton: true,
    });
  });

  it('leaves the menus out of a launch straight into a place, and starts the band after the art', () => {
    const plan = bootArtPlan(true);
    expect(plan.worldThumbs || plan.grannyFronts || plan.allInstruments || plan.titleArt).toBe(
      false,
    );
    expect(plan.audioAfterArt).toBe(true);
    // The Concert and the Colour-In Tour play with Granny, the gigs' visitors and the pause button.
    expect(plan.grannyPoses && plan.gigVisitors && plan.pauseButton).toBe(true);
  });

  it('leaves out of a Carnival launch (every plain build) what the Carnival never draws at start-up', () => {
    const plan = bootArtPlan(true, true);
    expect(plan.grannyPoses).toBe(false);
    expect(plan.gigVisitors).toBe(false);
    expect(plan.pauseButton).toBe(false);
    expect(plan.audioAfterArt).toBe(true);
  });
});
