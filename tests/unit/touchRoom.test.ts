import { describe, expect, it, afterEach, vi } from 'vitest';

// These pin the legacy assist rules; free aim (the default) has its own tests in freeaim.test.ts.
vi.mock('../../src/scenes/carnival/freeaim/freeaim.data', async (orig) => ({
  ...(await orig<typeof import('../../src/scenes/carnival/freeaim/freeaim.data')>()),
  FREEAIM_ON: false,
  FIXES_ON: false,
}));
import { pullFrom } from '../../src/scenes/carnival/controls/slingRules';
import { pullLimits } from '../../src/scenes/carnival/controls/pullMap';
import { edgeLimits } from '../../src/scenes/carnival/bottomsafe/bottomSafeRules';
import { touchEdgeLimits } from '../../src/scenes/carnival/bottomsafe/touchRoom';
import { feelState } from '../../src/scenes/carnival/pullfeel/depthFeelHook';

afterEach(() => {
  feelState.on = false;
});

const H = 720;
const power = (anchorY: number, travel: number, touch: boolean): number => {
  feelState.on = true;
  const lim = pullLimits(1280, H, 1, true);
  const l = touch ? touchEdgeLimits(anchorY, H, H, lim) : edgeLimits(anchorY, H, lim);
  return pullFrom({ x: 600, y: anchorY }, { x: 600, y: anchorY + travel }, false, l).power;
};

describe('a finger pressed low on a sideways screen', () => {
  it('is unchanged where there is room for the whole pull', () => {
    feelState.on = true;
    const lim = pullLimits(1280, H, 1, true);
    expect(touchEdgeLimits(100, H, H, lim)).toEqual(lim);
  });
  it('does not make a 96 px flick full power', () => {
    expect(power(620, 90, false)).toBeGreaterThan(0.9);
    expect(power(620, 90, true)).toBeLessThan(0.7);
  });
  it('still reaches full from a press with 0.18 of the side below it', () => {
    expect(power(560, 150, true)).toBeCloseTo(1, 5);
  });
  it('is off with the switch off', () => {
    feelState.on = true;
    const lim = pullLimits(1280, H, 1, true);
    expect(touchEdgeLimits(620, H, H, lim, false)).toEqual(lim);
  });
});

describe('a finger on an upright phone with a bottom band', () => {
  it('keeps a floor under the full pull and eases it', async () => {
    const { touchBandLimits } = await import('../../src/scenes/carnival/bottomsafe/touchRoom');
    const l = touchBandLimits({ minPx: 20, fullPx: 86 }, 492, 720);
    expect(l.fullPx).toBeCloseTo(129.6, 1);
    expect(l.curve).toBe(1.3);
    expect(touchBandLimits({ minPx: 20, fullPx: 492 }, 492, 720)).toEqual({
      minPx: 20,
      fullPx: 492,
    });
  });
});

describe('the floor is capped by the room', () => {
  it('a launcher press on a tablet upright still reaches over half power', async () => {
    const { touchBandLimits } = await import('../../src/scenes/carnival/bottomsafe/touchRoom');
    const l = touchBandLimits({ minPx: 20, fullPx: 86 }, 576, 886);
    expect(l.fullPx).toBeCloseTo(137.6, 1);
  });
});
