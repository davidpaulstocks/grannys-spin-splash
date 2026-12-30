/** Every thing a gang world's waves, early seconds, shooters and big moments can throw is its own gang, its loot, the boss or the singer: no cute strays. */

import { describe, expect, it } from 'vitest';

import { momentIn } from '../../src/scenes/carnival/bigmoment/bigMomentRules';
import { PIECE_ROWS } from '../../src/scenes/carnival/setpiece/setPieces.data';
import { GANG_SETS } from '../../src/scenes/carnival/worlds/gangSets';

const OTHER_WORLDS = Object.keys(GANG_SETS).filter((p) => p !== 'garden');

/** The ids a place's waves may throw (the log the doc asks for: one list a world). */
export function hittableIds(place: string): string[] {
  const set = GANG_SETS[place];
  if (!set) return [];
  const themed = Object.values(set.themes).flatMap((t) => [t.icon, ...t.pool, ...(t.lead ? [t.lead] : [])]);
  return [...new Set([...themed, ...set.early, ...set.shooters, ...set.loot])];
}

describe.each(OTHER_WORLDS)('the %s waves', (place) => {
  const set = GANG_SETS[place];
  const own = new Set([...(set?.members.map((m) => m.id) ?? []), ...(set?.loot ?? [])]);

  it('throw only its gang and its loot', () => {
    const strays = hittableIds(place).filter((id) => !own.has(id));
    expect(strays).toEqual([]);
  });

  it('never throw the cute things it retires', () => {
    for (const id of set?.retired ?? []) expect(hittableIds(place)).not.toContain(id);
  });

  it('never hold a parade, a pinata or a piggy zeppelin', () => {
    for (let round = 0; round < 8; round++)
      for (let i = 0; i < 25; i++) expect(momentIn(i, round, true)).toBe('gong');
  });

  it('lists its big set pieces (they are painted for it and shown, not thrown as strays)', () => {
    expect(PIECE_ROWS.filter((r) => r[0] === place).length).toBeGreaterThan(0);
  });
});
