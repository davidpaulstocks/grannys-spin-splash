import { afterEach, describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { hpAt } from '../../src/scenes/carnival/bosses/placeBossRules';
import { worldNumber } from '../../src/scenes/carnival/jeopardy/jeopardyRules';
import { doneIds, mapIndexOf, stageFrom, stageOf } from '../../src/scenes/carnival/wheel/stage';
import { setWheelArm, wheelSwitchedOff } from '../../src/scenes/carnival/wheel/wheelArm';
import { saveManager } from '../../src/systems/SaveManager';
import type { SaveData } from '../../src/types/save';

afterEach(() => setWheelArm(null));

describe('stageOf', () => {
  it('is the map index with the wheel off, for every place', () => {
    MAP_PLACES.forEach((p, i) => expect(stageOf(p.id)).toBe(i));
    expect(stageOf('finale')).toBe(-1);
    expect(worldNumber('garden')).toBe(1);
    expect(worldNumber('space')).toBe(25);
  });

  it('counts worlds done other than this one, plus whole laps', () => {
    const done = new Set(['garden', 'sea']);
    expect(stageFrom(0, done, 'space')).toBe(2);
    expect(stageFrom(0, done, 'sea')).toBe(1);
    expect(stageFrom(1, new Set<string>(), 'garden')).toBe(25);
  });

  it('reads the album and the show stars as done in lap zero, wheelDone later', () => {
    const base = saveManager.load();
    const save = {
      ...base,
      carnivalFreed: { garden: 3 },
      showStars: { sea: 3, kitchen: 1 },
    } as SaveData;
    expect([...doneIds(save)].sort()).toEqual(['garden', 'sea']);
    expect([...doneIds({ ...save, wheelLap: 1, wheelDone: ['car'] })]).toEqual(['car']);
  });

  it('follows the player with the arm on: the Space Station as the second world is world two', () => {
    setWheelArm('on');
    // the unit-test win factor is off, so the arm alone does not turn it on; check the pure form
    expect(stageFrom(0, new Set(['garden']), 'space')).toBe(1);
    expect(mapIndexOf('space')).toBe(24);
    expect(hpAt(1)).toBeLessThan(hpAt(24));
  });

  it('?wheel=0 switches the arm off in test-link builds only', () => {
    expect(wheelSwitchedOff('?wheel=0', true)).toBe(true);
    expect(wheelSwitchedOff('?wheel=0', false)).toBe(false);
    expect(wheelSwitchedOff('?wheel=1', true)).toBe(false);
  });
});
