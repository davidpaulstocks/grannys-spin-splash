import type Phaser from 'phaser';
import { describe, expect, it } from 'vitest';

import { launchGrowAt, launchGrowStart } from '../../src/scenes/carnival/projlook/launchGrow';
import { LAUNCH_GROW } from '../../src/scenes/carnival/projlook/look.data';
import { notePouch, takePouch } from '../../src/scenes/carnival/projlook/pouchRecord';

describe('a painted shot leaving the pouch or cup', () => {
  it('starts at the size it sat there, never under the least share nor over the most', () => {
    expect(launchGrowStart(40, 160)).toBeCloseTo(0.25);
    expect(launchGrowStart(4, 160)).toBe(LAUNCH_GROW.min);
    expect(launchGrowStart(200, 160)).toBeCloseTo(1.25);
    expect(launchGrowStart(1000, 160)).toBe(LAUNCH_GROW.max);
    expect(launchGrowStart(0, 160)).toBe(1);
    expect(launchGrowStart(40, 0)).toBe(1);
  });

  it('grows to its flight size in its first moments, smoothly', () => {
    expect(launchGrowAt(0, 0.25)).toBeCloseTo(0.25);
    expect(launchGrowAt(LAUNCH_GROW.ms, 0.25)).toBe(1);
    expect(launchGrowAt(LAUNCH_GROW.ms * 5, 0.25)).toBe(1);
    expect(launchGrowAt(30, 1)).toBe(1);
    let last = 0;
    for (let ms = 0; ms <= LAUNCH_GROW.ms; ms += 10) {
      const g = launchGrowAt(ms, 0.25);
      expect(g).toBeGreaterThanOrEqual(last);
      last = g;
    }
  });

  it('shrinks to its flight size as smoothly when the pouch held it bigger (a rapid launcher)', () => {
    expect(launchGrowAt(0, 1.8)).toBeCloseTo(1.8);
    expect(launchGrowAt(LAUNCH_GROW.ms, 1.8)).toBe(1);
    let last = 2;
    for (let ms = 0; ms <= LAUNCH_GROW.ms; ms += 10) {
      const g = launchGrowAt(ms, 1.8);
      expect(g).toBeLessThanOrEqual(last);
      expect(g).toBeGreaterThanOrEqual(1);
      last = g;
    }
  });

  it("takes the pouch's look only if it was drawn just before the release", () => {
    const img = {
      texture: { key: 'launcher_ammo_x' },
      displayWidth: 40,
      displayHeight: -30,
      rotation: 0.5,
    } as unknown as Phaser.GameObjects.Image;
    notePouch(img, 1000);
    expect(takePouch(1016)).toEqual({
      key: 'launcher_ammo_x',
      w: 40,
      h: 30,
      rotation: 0.5,
      at: 1000,
    });
    expect(takePouch(1000 + LAUNCH_GROW.freshMs + 1)).toBeUndefined();
  });
});
