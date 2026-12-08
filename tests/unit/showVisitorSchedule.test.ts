import { describe, expect, it } from 'vitest';

import { castForGig } from '../../src/entities/visitor/visitorSchedule';
import { VISITOR_DEFS } from '../../src/entities/visitor/visitor.data';
import {
  ShowVisitorSchedule,
  maxLiveInAct,
  showCast,
} from '../../src/scenes/show/ShowVisitorSchedule';

const ctx = (liveCount = 0, started = true) => ({
  started,
  frenzyActive: false,
  timeRemainingMs: Infinity,
  liveCount,
});

describe('the Show visitors', () => {
  it('come from act two: one at a time, two in act three', () => {
    expect(maxLiveInAct(0)).toBe(0);
    expect(maxLiveInAct(1)).toBe(1);
    expect(maxLiveInAct(2)).toBe(2);
  });
  it('are only treats in a first show, and the first of any show is a treat', () => {
    const cast = castForGig('kitchen', 7);
    expect(showCast(cast, true).every((id) => VISITOR_DEFS[id].kind === 'treat')).toBe(true);
    let act = 1;
    const schedule = new ShowVisitorSchedule(
      showCast(cast, false),
      () => act,
      () => 0.3,
    );
    let first = null;
    for (let i = 0; i < 2000 && !first; i++) first = schedule.update(16, ctx());
    expect(first && VISITOR_DEFS[first].kind).toBe('treat');
    act = 0;
    expect(schedule.update(60000, ctx())).toBeNull();
  });
  it('wait while they may not start and while the stage is full', () => {
    const schedule = new ShowVisitorSchedule(
      castForGig('kitchen', 7),
      () => 1,
      () => 0.5,
    );
    expect(schedule.update(100000, ctx(0, false))).toBeNull();
    expect(schedule.update(100000, ctx(1))).toBeNull();
    expect(schedule.update(16, ctx(0))).not.toBeNull();
  });
});
