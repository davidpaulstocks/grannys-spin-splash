import { beforeEach, describe, expect, it, vi } from 'vitest';

import { REST_AIM, restShare, standRig } from '../../src/scenes/carnival/rig/restAim';
import type { BarrelRig } from '../../src/scenes/show/rig/BarrelRig';
import { view } from '../../src/utils/view';

describe('the launcher between shots', () => {
  const update = vi.fn();
  let rig: BarrelRig & { pulled: boolean };
  const f = { aimX: 300, aimY: 900, touch: true, down: false };
  const back = REST_AIM.afterMs + REST_AIM.overMs;
  beforeEach(() => {
    update.mockClear();
    rig = { update, pulled: false } as unknown as typeof rig;
  });

  it('waits, then comes back smoothly', () => {
    expect(restShare(0)).toBe(0);
    expect(restShare(REST_AIM.afterMs)).toBe(0);
    expect(restShare(REST_AIM.afterMs + REST_AIM.overMs / 2)).toBeCloseTo(0.5);
    expect(restShare(back)).toBe(1);
  });
  it('stands in the middle once a finger has been gone a while', () => {
    standRig(rig, f, 0);
    expect(update).toHaveBeenLastCalledWith(300, 900);
    standRig(rig, f, back);
    expect(update.mock.lastCall?.[0]).toBe(view.centreX);
  });
  it('stays on the aim while it is drawn, and for a mouse', () => {
    rig.pulled = true;
    standRig(rig, f, 0);
    standRig(rig, f, 5000);
    expect(update).toHaveBeenLastCalledWith(300, 900);
    rig.pulled = false;
    const mouse = { ...f, aimY: 200, touch: false };
    standRig(rig, mouse, 6000);
    standRig(rig, mouse, 9000);
    expect(update).toHaveBeenLastCalledWith(300, 200);
    const low = { ...mouse, aimY: view.bottom - 20 };
    standRig(rig, low, 9100);
    standRig(rig, low, 9100 + back);
    expect(update.mock.lastCall?.[0]).toBe(view.centreX);
  });
});
