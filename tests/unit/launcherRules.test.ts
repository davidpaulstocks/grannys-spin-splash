import { describe, expect, it } from 'vitest';

import { launcherArt, launcherPose, PULL_SQUASH } from '../../src/scenes/carnival/rig/launcherRules';

describe('launcherPose', () => {
  it('rests at no pull and draws past half', () => {
    expect(launcherPose(0)).toEqual({ frame: 'rest', squash: 1, widen: 1, backPx: 0 });
    expect(launcherPose(0.49).frame).toBe('rest');
    expect(launcherPose(0.5).frame).toBe('draw');
    expect(launcherPose(1).squash).toBeCloseTo(1 - PULL_SQUASH);
  });
  it('clamps and survives bad numbers', () => {
    expect(launcherPose(9).squash).toBeCloseTo(1 - PULL_SQUASH);
    expect(launcherPose(-3).backPx).toBe(0);
    expect(launcherPose(NaN).frame).toBe('rest');
  });
});

describe('launcherArt', () => {
  const table = { shark_soaker: 0.5 };
  it('maps a painted blaster to its file', () => {
    expect(launcherArt('shark_soaker', table)).toEqual({
      key: 'launcher_shark_soaker',
      path: 'sprites/rig/launchers/shark_soaker.webp',
      muzzleX: 0.5,
    });
  });
  it('is null for an unpainted one', () => {
    expect(launcherArt('pistol', table)).toBeNull();
  });
});
