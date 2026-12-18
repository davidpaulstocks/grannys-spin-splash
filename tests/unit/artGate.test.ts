import { describe, expect, it, vi } from 'vitest';

import {
  ART_GATE_TIMEOUT_MS,
  GATE_SCREEN_AFTER_MS,
  gateProgress,
  gateScreenDue,
  gateStep,
  slowArtDelay,
} from '../../src/utils/artGateRules';

/** config.ts pulls in Phaser (which needs a canvas); the art lists only want the canvas sizes. */
vi.mock('../../src/config', () => ({ GAME_WIDTH: 1280, GAME_HEIGHT: 720 }));

describe('when a leaving scene stops waiting for pictures', () => {
  it('goes at once when nothing is missing, however little time has passed', () => {
    expect(gateStep(0, 0, false, false)).toBe('go');
    expect(gateStep(0, 50, true, false)).toBe('go');
  });

  it('waits while pictures are still loading', () => {
    expect(gateStep(2, 1000, true, false)).toBe('wait');
    expect(gateStep(1, ART_GATE_TIMEOUT_MS - 1, true, true)).toBe('wait');
  });

  it('tries once more when the loader has finished and a picture is still missing', () => {
    expect(gateStep(1, 2000, false, false)).toBe('retry');
  });

  it('gives up when the retry failed too, and at about eight seconds whatever is happening', () => {
    expect(gateStep(1, 3000, false, true)).toBe('timeout');
    expect(gateStep(3, ART_GATE_TIMEOUT_MS, true, false)).toBe('timeout');
    expect(ART_GATE_TIMEOUT_MS).toBe(8000);
  });
});

describe('what to prefetch for a place', () => {
  it('lists the backdrop for the way the screen is held, first, and each picture once', async () => {
    const { placePictures } = await import('../../src/scenes/show/placeArt');
    const wide = placePictures('workshop', { portrait: false, restored: false, freed: false });
    const tall = placePictures('workshop', { portrait: true, restored: false, freed: false });
    expect(wide[0]?.path).toBe('sprites/worlds/workshop_bg.webp');
    expect(tall[0]?.path).toBe('sprites/worlds/workshop_bg_tall.webp');
    expect(new Set(wide.map((p) => p.key)).size).toBe(wide.length);
  });

  it('leaves out the cage once the leader is freed and the chest once the place is restored', async () => {
    const { placePictures } = await import('../../src/scenes/show/placeArt');
    const fresh = placePictures('kitchen', { portrait: false, restored: false, freed: false });
    const done = placePictures('kitchen', { portrait: false, restored: true, freed: true });
    expect(fresh.length).toBeGreaterThan(done.length);
    expect(done.some((p) => p.path.includes('cage'))).toBe(false);
    expect(done.some((p) => p.path.includes('chest'))).toBe(false);
    expect(fresh.some((p) => p.path.includes('chest'))).toBe(true);
  });

  it('lists the map panels around a place, and none for a place not on the map', async () => {
    const { mapPanelPictures, nextPlaceAfter } = await import('../../src/scenes/show/placeArt');
    const size = { width: 1280, height: 720 };
    const around = mapPanelPictures('workshop', true, size);
    expect(around.length).toBeGreaterThan(0);
    expect(mapPanelPictures('nowhere', true, size)).toEqual([]);
    expect(nextPlaceAfter('garden')).toBe('kitchen');
    expect(nextPlaceAfter('space')).toBe('space');
  });
});

describe('the loading screen at the gate', () => {
  it('stays away for a short wait and comes after a quarter of a second', () => {
    expect(gateScreenDue(GATE_SCREEN_AFTER_MS - 1)).toBe(false);
    expect(gateScreenDue(GATE_SCREEN_AFTER_MS)).toBe(true);
  });

  it('reports the share of pictures that have arrived', () => {
    expect(gateProgress(4, 4)).toBe(0);
    expect(gateProgress(4, 1)).toBe(0.75);
    expect(gateProgress(0, 0)).toBe(1);
    expect(gateProgress(2, 5)).toBe(0);
  });

  it('reads the slow picture test link, ignoring nonsense and capping it', () => {
    expect(slowArtDelay('?slowart=3000')).toBe(3000);
    expect(slowArtDelay('?slowart=999999')).toBe(7000);
    expect(slowArtDelay('?slowart=abc')).toBe(0);
    expect(slowArtDelay('?slowart=-5')).toBe(0);
    expect(slowArtDelay('')).toBe(0);
  });
});
