/** No wheel before the first win (owner, 2026-12-31: it said "Disco" and put him in the Garden). */
import type Phaser from 'phaser';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const env = vi.hoisted(() => ({ save: {} as unknown, search: '' }));
vi.mock('../../src/systems/SaveManager', () => ({
  saveManager: { load: () => env.save, save: (s: unknown) => (env.save = s) },
}));
vi.mock('../../src/systems/testSave', () => ({
  TEST_LINKS_ENABLED: true,
  pageSearch: () => env.search,
}));
vi.mock('../../src/slowfight/quickStart', () => ({ skipsOpeningWheel: () => false }));
vi.mock('../../src/scenes/carnival/wheel/wheelArm', () => ({ wheelOn: () => true }));

import { startWheelOverlay } from '../../src/scenes/carnival/wheel/wheelLaunch';
import { launchPlan } from '../../src/scenes/carnival/wheel/wheelState';

const launch = vi.fn();
const scene = { scene: { launch } } as unknown as Phaser.Scene;

describe('the wheel at a launch', () => {
  beforeEach(() => {
    launch.mockClear();
    env.search = '';
  });
  it('never shows before a world is won: first ever, or back with the Garden half played', () => {
    env.save = { showStars: {} };
    startWheelOverlay(scene, 'garden');
    env.save = { showStars: {}, wheelCurrent: 'garden', wheelStarted: ['garden'] };
    startWheelOverlay(scene, 'garden');
    expect(launch).not.toHaveBeenCalled();
  });
  it('shows the card and the claim only, never a spin, to a player back after winning the Garden', () => {
    env.save = { showStars: { garden: 3 } };
    startWheelOverlay(scene, launchPlan(env.save as never).place);
    expect(launch).toHaveBeenCalledTimes(1);
    expect(launch.mock.calls[0]?.[1]).toMatchObject({ intro: false, reveal: true });
  });
  it('still spins for ?wheeldemo=1', () => {
    env.save = { showStars: {} };
    env.search = '?wheeldemo=1';
    startWheelOverlay(scene, 'garden');
    expect(launch).toHaveBeenCalledTimes(1);
  });
});
