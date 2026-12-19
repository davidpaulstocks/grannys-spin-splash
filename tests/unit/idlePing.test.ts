import { describe, expect, it } from 'vitest';

import {
  idlePingDue,
  pingAimHeld,
  pingHandShown,
} from '../../src/scenes/concert/teach/idlePingRules';

const base = {
  touch: false,
  targetWaiting: true,
  idleMs: 4000,
  sincePingMs: Infinity,
  busy: false,
};

describe('the idle-mouse aim ping', () => {
  it('fires after 4 s of a still mouse with a target waiting', () => {
    expect(idlePingDue(base)).toBe(true);
    expect(idlePingDue({ ...base, idleMs: 3900 })).toBe(false);
  });
  it('not for a finger, a busy stage or no target', () => {
    expect(idlePingDue({ ...base, touch: true })).toBe(false);
    expect(idlePingDue({ ...base, busy: true })).toBe(false);
    expect(idlePingDue({ ...base, targetWaiting: false })).toBe(false);
  });
  it('at most once per 10 s', () => {
    expect(idlePingDue({ ...base, sincePingMs: 9000 })).toBe(false);
    expect(idlePingDue({ ...base, sincePingMs: 10000 })).toBe(true);
  });
  it('holds the aim for 0.6 s and the hand for 2.4 s', () => {
    expect(pingAimHeld(300)).toBe(true);
    expect(pingAimHeld(700)).toBe(false);
    expect(pingHandShown(2000)).toBe(true);
    expect(pingHandShown(2500)).toBe(false);
    expect(pingAimHeld(-Infinity)).toBe(false);
  });
});
