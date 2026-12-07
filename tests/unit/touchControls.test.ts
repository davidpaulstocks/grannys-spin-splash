import { describe, expect, it } from 'vitest';

import {
  isHandheld,
  isUprightPhoneFrame,
  wantsTouchControls,
  type DeviceFacts,
} from '../../src/ui/touchControls';

const DESKTOP: DeviceFacts = {
  handheldOs: false,
  touchPoints: 0,
  coarsePointer: false,
  width: 1440,
  height: 800,
};

describe('who gets on-screen touch controls', () => {
  it("gives none to a desktop with a mouse, at any of Poki's sideways sizes", () => {
    for (const [width, height] of [
      [1440, 800],
      [1031, 580],
      [836, 470],
      [640, 360],
    ] as const) {
      expect(wantsTouchControls({ ...DESKTOP, width, height }, false), `${width}x${height}`).toBe(
        false,
      );
    }
  });

  it('gives none to a touchscreen laptop while its mouse is in use', () => {
    const laptop = { ...DESKTOP, touchPoints: 10 };
    expect(isHandheld(laptop)).toBe(false);
    expect(wantsTouchControls(laptop, false)).toBe(false);
  });

  it('gives them to a touchscreen laptop while a finger is in use', () => {
    expect(wantsTouchControls({ ...DESKTOP, touchPoints: 10 }, true)).toBe(true);
  });

  it('gives them to a phone or tablet either way up', () => {
    const phone = { ...DESKTOP, handheldOs: true, touchPoints: 5, coarsePointer: true };
    expect(wantsTouchControls({ ...phone, width: 390, height: 844 }, false)).toBe(true);
    expect(wantsTouchControls({ ...phone, width: 844, height: 390 }, false)).toBe(true);
    // A tablet whose browser says it is a desktop, but whose pointer is a finger.
    const tablet = { ...DESKTOP, touchPoints: 5, coarsePointer: true, width: 1180, height: 820 };
    expect(isHandheld(tablet)).toBe(true);
  });

  it("gives them to Poki's upright phone preview on a desktop, and not to the same frame sideways", () => {
    expect(isUprightPhoneFrame({ ...DESKTOP, width: 414, height: 896 })).toBe(true);
    expect(wantsTouchControls({ ...DESKTOP, width: 414, height: 896 }, false)).toBe(true);
    expect(wantsTouchControls({ ...DESKTOP, width: 896, height: 414 }, false)).toBe(false);
    // An upright desktop monitor is not a phone.
    expect(isUprightPhoneFrame({ ...DESKTOP, width: 1080, height: 1920 })).toBe(false);
  });
});
