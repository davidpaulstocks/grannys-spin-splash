import { describe, expect, it } from 'vitest';

import type { CarnivalBoss } from '../../src/scenes/carnival/CarnivalBoss';
import { Combo } from '../../src/scenes/carnival/carnivalRules';
import { debugApi, type DebugParts } from '../../src/scenes/carnival/carnivalDebugApi';
import { newCarnivalState } from '../../src/scenes/carnival/carnivalState';

/** The parts the dev hook reads, with a boss that the fake `startBoss` brings on. */
function parts(): { d: DebugParts; started: () => number } {
  let boss: CarnivalBoss | null = null;
  let n = 0;
  const d: DebugParts = {
    state: newCarnivalState(),
    director: () => undefined,
    combo: new Combo(),
    field: () => undefined,
    boss: () => boss,
    fire: () => undefined,
    arc: () => null,
    startBoss: () => {
      n++;
      boss = {} as CarnivalBoss;
    },
  };
  return { d, started: () => n };
}

describe('the dev hook never brings a second boss (QA, 2026-12-23)', () => {
  it('starts the boss once, however often it is asked', () => {
    const { d, started } = parts();
    const api = debugApi(d);
    api.startBoss();
    api.startBoss();
    api.startBoss();
    expect(started()).toBe(1);
  });
});
