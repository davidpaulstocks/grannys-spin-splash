import { describe, expect, it } from 'vitest';

import { LOOP_HARDER } from '../../src/scenes/carnival/carnival.data';
import { HIT_CAP } from '../../src/scenes/carnival/hitcap/hitCap.data';
import { hitCap, swoopCap } from '../../src/scenes/carnival/hitcap/hitCapRules';
import { rowLook, shellLeft } from '../../src/scenes/carnival/impact/healthRowRules';
import { PIPS } from '../../src/scenes/carnival/impact/soak.data';
import { pipCount } from '../../src/scenes/carnival/impact/soakRules';
import { SET_PIECE_TARGETS } from '../../src/scenes/carnival/setpiece/setPieceTargets';
import { TARGET_DEFS, targetDef, type TargetDef } from '../../src/scenes/carnival/targets.data';
import { PLACE_CAST_TARGETS } from '../../src/scenes/carnival/waves/placeCastTargets';

/** Every creature the carnival can throw (bosses aside), singers included. */
const ALL: readonly TargetDef[] = [...TARGET_DEFS, ...SET_PIECE_TARGETS, ...PLACE_CAST_TARGETS]
  .filter((d) => !d.boss)
  .map((d) => targetDef(d.id));
const SCALES = [0.25, 1, 1 + LOOP_HARDER, 1 + 3 * LOOP_HARDER, 4];

/** The splashes it takes in all (shield included): a singer is drenched by its hit points, never capped above the cap. */
const totalOf = (d: TargetDef, scale: number, cut: number): number =>
  d.kind === 'singer' ? Math.min(HIT_CAP.max, d.hp) : hitCap(d.hp, d.shield, scale, cut);

/** What the row looks like after `taken` splashes: drops filled, shields cracked. */
function seen(total: number, shield: number, taken: number): string {
  const n = pipCount(total);
  return Array.from({ length: n }, (_, i) => {
    const l = rowLook(i, taken, total, n, shield);
    return `${l.shield ? 's' : 'd'}${l.level.toFixed(2)}`;
  }).join(',');
}

describe('the health cue (the second audit)', () => {
  it('knows the singers and the set pieces, the creatures the first audit left out or let go unseen', () => {
    expect(ALL.filter((d) => d.kind === 'singer').length).toBeGreaterThanOrEqual(8);
    expect(ALL.filter((d) => d.id.startsWith('sp_')).length).toBeGreaterThanOrEqual(48);
  });

  it('gives every creature that takes more than one splash one drop a splash, never more than the cap', () => {
    for (const d of ALL)
      for (const scale of SCALES)
        for (const cut of [0, 1]) {
          const total = totalOf(d, scale, cut);
          expect(total, d.id).toBeLessThanOrEqual(HIT_CAP.max);
          if (total < 2) continue;
          expect(pipCount(total), `${d.id} at ${scale}`).toBe(total);
          expect(total, d.id).toBeLessThanOrEqual(PIPS.max);
        }
  });

  it('changes what is seen on every splash, from the first to the send-off (no splash does nothing)', () => {
    for (const d of ALL)
      for (const scale of SCALES)
        for (const cut of [0, 1]) {
          const total = totalOf(d, scale, cut);
          if (total < 2) continue;
          const shield = d.kind === 'singer' ? 0 : Math.min(d.shield, total - 1);
          let before = seen(total, shield, 0);
          for (let k = 1; k <= total; k++) {
            const now = seen(total, shield, k);
            expect(now, `${d.id} splash ${k} of ${total}`).not.toBe(before);
            before = now;
          }
        }
  });

  it('shows a shield as shields in the row and a shell until the last of it breaks', () => {
    const shielded = ALL.filter((d) => d.shield > 0);
    expect(shielded.map((d) => d.id)).toEqual(
      expect.arrayContaining(['gnome', 'treasure_chest', 'sponge_knight']),
    );
    for (const d of shielded) {
      const total = hitCap(d.hp, d.shield, 1, 0);
      const n = pipCount(total);
      const shields = Array.from({ length: n }, (_, i) => rowLook(i, 0, total, n, d.shield).shield);
      expect(shields.filter(Boolean).length, d.id).toBe(d.shield);
      expect(shellLeft(0, d.shield)).toBe(d.shield);
      expect(shellLeft(d.shield, d.shield)).toBe(0);
    }
  });

  it('gives a swooper the same row: one drop a splash at every place', () => {
    for (let idx = 0; idx < 25; idx++)
      for (const cut of [0, 1]) {
        const cap = swoopCap(idx, cut);
        if (cap < 2) continue;
        expect(pipCount(cap)).toBe(cap);
      }
  });
});
