import { describe, expect, it } from 'vitest';

import { beginNudge, endNudge, noteRefit, setNudge } from '../../src/utils/cameraNudge';

/** The rest scroll a fit gives a camera of this size, as `fitCameraToLogicalSize` does. */
function fit(cam: { scrollX: number; scrollY: number }, w: number, h: number): void {
  cam.scrollX = -(w - 1280) / 2;
  cam.scrollY = -(h - 720) / 2;
  noteRefit(cam);
}

describe('camera nudges', () => {
  it('a nudge returns the camera to where it began', () => {
    const cam = { scrollX: 280, scrollY: -419 };
    const run = beginNudge(cam);
    setNudge(cam, run, 0, 1, 6);
    setNudge(cam, run, 0, 1, 2);
    endNudge(cam, run, 0, 1);
    expect(cam).toEqual({ scrollX: 280, scrollY: -419 });
  });
  it('concurrent nudges each take off only their own offset', () => {
    const cam = { scrollX: 0, scrollY: 0 };
    const a = beginNudge(cam);
    const b = beginNudge(cam);
    setNudge(cam, a, 1, 0, 5);
    setNudge(cam, b, 0, 1, 4);
    endNudge(cam, a, 1, 0);
    endNudge(cam, b, 0, 1);
    expect(cam).toEqual({ scrollX: 0, scrollY: 0 });
  });
  it('a refit in the middle of a nudge is not undone: the camera ends at the new fit', () => {
    const cam = { scrollX: 0, scrollY: 0 };
    fit(cam, 720, 1558);
    const run = beginNudge(cam);
    setNudge(cam, run, 0, 1, 8);
    fit(cam, 720, 1440);
    expect(setNudge(cam, run, 0, 1, 3)).toBe(false);
    endNudge(cam, run, 0, 1);
    expect(cam.scrollY).toBe(-360);
    expect(cam.scrollX).toBe(280);
  });
  it('a nudge begun after a refit works on the new fit', () => {
    const cam = { scrollX: 0, scrollY: 0 };
    fit(cam, 720, 1440);
    const run = beginNudge(cam);
    setNudge(cam, run, 0, 1, 5);
    endNudge(cam, run, 0, 1);
    expect(cam.scrollY).toBe(-360);
  });
});
