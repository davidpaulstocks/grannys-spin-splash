import { describe, expect, it } from 'vitest';

import { GUN_DEFS } from '../../src/entities/gun/gun.data';
import { affordCueDue, affordCueGun } from '../../src/scenes/show/affordRules';

const owned = GUN_DEFS.filter((g) => g.cost === 0).map((g) => g.id);
const next = GUN_DEFS.find((g) => !owned.includes(g.id));

describe('the in-play affordable cue', () => {
  it('cues the next blaster once the vault plus the haul reaches its price', () => {
    const cost = next?.cost ?? 0;
    expect(affordCueGun({ unlockedGuns: owned, vault: 0 }, cost - 1)).toBeNull();
    expect(affordCueGun({ unlockedGuns: owned, vault: 0 }, cost)?.id).toBe(next?.id);
    expect(affordCueGun({ unlockedGuns: owned, vault: cost }, 0)?.id).toBe(next?.id);
  });

  it('never cues twice in a show, nor when every blaster is owned', () => {
    expect(affordCueDue({ unlockedGuns: owned, vault: 1e9 }, 0, true)).toBeNull();
    expect(affordCueGun({ unlockedGuns: GUN_DEFS.map((g) => g.id), vault: 1e9 }, 1e9)).toBeNull();
  });
});
