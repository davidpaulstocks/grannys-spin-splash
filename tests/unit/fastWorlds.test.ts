import { beforeEach, describe, expect, it, vi } from 'vitest';

const at = { stage: 0 };
vi.mock('../../src/scenes/carnival/wheel/stage', () => ({
  stageOf: () => at.stage,
  doneIds: () => new Set(),
}));

import { ARC } from '../../src/scenes/carnival/arc.data';
import { dropK, drainK } from '../../src/scenes/carnival/arcRules';
import {
  cagedFromStart,
  fastWorld,
  forceFastWorlds,
  opensAtOnce,
} from '../../src/scenes/carnival/fastworlds/fastWorlds';
import { FAST_MARKS, FAST_PACE } from '../../src/scenes/carnival/fastworlds/fastWorlds.data';
import { marksFor } from '../../src/scenes/carnival/gardenlen/lockMarks';
import { lastSlot, nextSlot, paceFor } from '../../src/scenes/carnival/waves/placePace';

beforeEach(() => forceFastWorlds(true));

describe('the one-minute worlds', () => {
  it('are the second to fifth a player meets, whichever they are', () => {
    const fast = [0, 1, 4, 5, 24, 30].map((s) => ((at.stage = s), fastWorld('sea')));
    expect(fast).toEqual([false, true, true, false, false, false]);
  });
  it('are two crowds and the villain, and their own bar', () => {
    at.stage = 2;
    expect(paceFor('sea')).toBe(FAST_PACE);
    expect(marksFor('sea')).toBe(FAST_MARKS);
    expect(nextSlot('sea', 1)).toBe(2);
    expect(nextSlot('sea', 2)).toBeNull();
    expect(lastSlot('sea')).toBe(2);
  });
  it('bring the villain within 25 s for a player who does nothing', () => {
    const full =
      FAST_MARKS.mercyFromMs / 1000 + (FAST_MARKS.thresholds[2] ?? 0) / FAST_MARKS.mercyPerS;
    expect(full).toBeLessThan(25);
  });
  it('open at once, with the cage in its corner, in every world after the first', () => {
    const open = [0, 1, 9].map((s) => ((at.stage = s), opensAtOnce('sea')));
    expect(open).toEqual([false, true, true]);
    expect(dropK(cagedFromStart(0))).toBe(1);
    expect(drainK(cagedFromStart(ARC.drainMs))).toBe(1);
  });
  it('are as they were with the switch off', () => {
    forceFastWorlds(false);
    at.stage = 1;
    expect(fastWorld('sea')).toBe(false);
    expect(opensAtOnce('sea')).toBe(false);
    expect(paceFor('sea').slots).toEqual([1, 2, 5]);
  });
});
