import { describe, expect, it } from 'vitest';

import { GONG_FAMILIES } from '../../src/scenes/carnival/gong/gong.data';
import { WaveDirector, type DirectorView } from '../../src/scenes/carnival/waveDirector';

const VIEW: DirectorView = {
  alive: 5,
  instrumentsAlive: 0,
  instrumentsFree: 0,
  bossAlive: false,
  gold: 500,
};

function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a = (Math.imul(a, 1664525) + 1013904223) >>> 0;
    return a / 4294967296;
  };
}

describe('WaveDirector.jumpTo', () => {
  it('throws only the asked family within 600 ms and drops what was pending', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const d = new WaveDirector(seeded(seed));
      d.update(3000, VIEW);
      expect(d.jumpTo(GONG_FAMILIES.dashers ?? [], 3)).toBe(true);
      const ids: string[] = [];
      for (let t = 0; t < 600; t += 20) ids.push(...d.update(20, VIEW).spawns);
      expect(ids.length).toBeGreaterThanOrEqual(3);
      for (const id of ids) expect(GONG_FAMILIES.dashers).toContain(id);
    }
  });
  it('keeps the family until the wave changes, then goes back to normal', () => {
    const d = new WaveDirector(seeded(9));
    d.update(1000, VIEW);
    d.jumpTo(GONG_FAMILIES.floaters ?? [], 0);
    expect(d.family).not.toBeNull();
    // The wall empties (the player clears it) and the wave runs out: the next wave resets the family.
    for (let t = 0; t < 30000; t += 100) d.update(100, { ...VIEW, alive: 0 });
    expect(d.wave).toBeGreaterThan(1);
    expect(d.family).toBeNull();
  });
  it('refuses outside the waves', () => {
    const d = new WaveDirector(seeded(2));
    d.bossDone();
    expect(d.jumpTo(GONG_FAMILIES.dashers ?? [], 3)).toBe(false);
    expect(d.family).toBeNull();
  });
  it('keeps blockers and thieves out of a family when they cannot land, but never leaves it empty', () => {
    const d = new WaveDirector(seeded(4));
    d.update(1000, VIEW);
    d.jumpTo(['umbrella', 'cat', 'cupcake'], 6);
    const ids = d.update(20, { ...VIEW, gold: 0 }).spawns;
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) expect(id).toBe('cupcake');
    const d2 = new WaveDirector(seeded(5));
    d2.update(1000, VIEW);
    d2.jumpTo(['umbrella', 'cat'], 2);
    for (const id of d2.update(20, { ...VIEW, gold: 0 }).spawns)
      expect(['umbrella', 'cat']).toContain(id);
  });
});
