import { describe, expect, it, vi } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { bankShow } from '../../src/scenes/show/showBanking';
import { SaveManager } from '../../src/systems/SaveManager';

/** config.ts pulls in Phaser (which needs a canvas); the pay rules only want the two canvas sizes. */
vi.mock('../../src/config', () => ({ GAME_WIDTH: 1280, GAME_HEIGHT: 720 }));

const [first, second, third] = MAP_PLACES.map((p) => p.id);

describe('banking a finished show', () => {
  it('opens a chest of coins on the first passing and adds the show and the chest to the bank', () => {
    const saves = new SaveManager();
    const banked = bankShow(saves, { worldId: first ?? '', stars: 1, coins: 1000 });
    expect(banked.passed).toBe(true);
    expect(banked.chest).toBeGreaterThan(0);
    expect(saves.load().vault).toBe(banked.bankBefore + 1000 + banked.chest);
    const again = bankShow(saves, { worldId: first ?? '', stars: 1, coins: 500 });
    expect(again.chest).toBe(0);
  });

  it('says Almost! and gives no chest for fewer than three stars at the third place, and offers the next blaster', () => {
    const saves = new SaveManager();
    saves.save({
      ...saves.load(),
      showStars: { [first ?? '']: 1, [second ?? '']: 1 },
      openedPlaces: [second ?? '', third ?? ''],
    });
    const banked = bankShow(saves, { worldId: third ?? '', stars: 2, coins: 800 });
    expect(banked.almost).toBe(true);
    expect(banked.chest).toBe(0);
    expect(banked.offer).toBeDefined();
    expect(banked.record.newStars).toBe(2);
  });

  it('marks the first time all three acts are won as the bandleader freed', () => {
    const saves = new SaveManager();
    expect(bankShow(saves, { worldId: first ?? '', stars: 3, coins: 0 }).freedNow).toBe(true);
    expect(bankShow(saves, { worldId: first ?? '', stars: 3, coins: 0 }).freedNow).toBe(false);
  });
});
