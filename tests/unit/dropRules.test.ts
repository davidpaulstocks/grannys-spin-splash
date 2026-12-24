import { describe, expect, it } from 'vitest';

import { LOOP_HARDER } from '../../src/scenes/carnival/carnival.data';
import { HIT_CAP } from '../../src/scenes/carnival/hitcap/hitCap.data';
import { hitCap, swoopCap } from '../../src/scenes/carnival/hitcap/hitCapRules';
import {
  LOB_SPLASH_MAX,
  addSplash,
  afterHit,
  dropLevel,
  drainedDrop,
  emptiedBetween,
  lobShare,
  splashesToFinish,
} from '../../src/scenes/carnival/impact/dropRules';
import { rowLook } from '../../src/scenes/carnival/impact/healthRowRules';
import { pipCount } from '../../src/scenes/carnival/impact/soakRules';
import { damageFor } from '../../src/scenes/carnival/reactions';
import { SET_PIECE_TARGETS } from '../../src/scenes/carnival/setpiece/setPieceTargets';
import { creatureDamage, LOB, pulledShot, swoopWeight } from '../../src/scenes/carnival/skill/shotRules';
import { SHOT } from '../../src/scenes/carnival/skill/skill.data';
import { TARGET_DEFS, targetDef, type TargetDef } from '../../src/scenes/carnival/targets.data';
import { PLACE_CAST_TARGETS } from '../../src/scenes/carnival/waves/placeCastTargets';

const ALL: readonly TargetDef[] = [...TARGET_DEFS, ...SET_PIECE_TARGETS, ...PLACE_CAST_TARGETS]
  .filter((d) => !d.boss && d.kind !== 'singer')
  .map((d) => targetDef(d.id));
const SCALES = [0.25, 1, 1 + LOOP_HARDER, 1 + 3 * LOOP_HARDER, 4];
const SHOTS = [LOB, pulledShot(0.3), pulledShot(1)];
const row = (taken: number, total: number): number[] => {
  const n = pipCount(total);
  return Array.from({ length: n }, (_, i) => dropLevel(i, taken, total, n));
};
const sum = (a: number[]): number => a.reduce((x, y) => x + y, 0);

describe('the health row empties (lives, not a meter that fills)', () => {
  it('starts full and ends empty, the rightmost drop first', () => {
    expect(row(0, 4)).toEqual([1, 1, 1, 1]);
    expect(row(1, 4)).toEqual([1, 1, 1, 0]);
    expect(row(3, 4)).toEqual([1, 0, 0, 0]);
    expect(row(4, 4)).toEqual([0, 0, 0, 0]);
  });

  it('nibbles a drop from its top on a partial splash', () => {
    expect(row(0.5, 4)).toEqual([1, 1, 1, 0.5]);
    const r = row(0.35, 4);
    expect(r[3]).toBeCloseTo(0.65, 5);
    expect(drainedDrop(0, 0.35, 4, 4)).toBe(3);
    expect(emptiedBetween(0, 0.35, 4, 4)).toEqual([]);
  });

  it('pops each drop that runs dry, once', () => {
    expect(emptiedBetween(0.5, 1, 4, 4)).toEqual([3]);
    expect(emptiedBetween(0, 2, 4, 4)).toEqual([2, 3]);
    expect(emptiedBetween(1, 1, 4, 4)).toEqual([]);
  });

  it('puts a shield on the rightmost drops (taken first)', () => {
    const shields = [0, 1, 2, 3].map((i) => rowLook(i, 0, 4, 4, 2).shield);
    expect(shields).toEqual([false, false, true, true]);
  });

  it('snaps a crumb of damage away so six thirds finish a creature', () => {
    let hp = 4;
    for (let i = 0; i < 6; i++) hp = afterHit(hp, 4 / 6);
    expect(hp).toBeLessThanOrEqual(0);
    let hits = 0;
    for (let i = 0; i < 6; i++) hits = addSplash(hits, 4 / 6, 4);
    expect(hits).toBe(4);
  });

  it('raises a lob so lobs alone never need more than LOB_SPLASH_MAX splashes', () => {
    expect(lobShare(SHOT.lobMultiHit, 4, 0)).toBeCloseTo(4 / LOB_SPLASH_MAX);
    expect(lobShare(SHOT.lobMultiHit, 2, 2)).toBe(SHOT.lobMultiHit);
    expect(creatureDamage(1, 4, LOB, 0)).toBeCloseTo(4 / LOB_SPLASH_MAX);
    expect(swoopWeight(LOB, 4, 0)).toBeCloseTo(4 / LOB_SPLASH_MAX);
  });
});

describe('damage dealt against health, every creature kind in the data', () => {
  it('finishes every creature within the cap (pulled) or LOB_SPLASH_MAX (lobs), every splash emptying the row a step, the last at its death', () => {
    for (const d of ALL)
      for (const scale of SCALES)
        for (const cut of [0, 1]) {
          const total = hitCap(d.hp, d.shield, scale, cut);
          const shield = Math.min(d.shield, total - 1);
          const body = total - shield;
          for (const shot of SHOTS)
            for (const q of ['graze', 'clean', 'bullseye'] as const) {
              const dmg = creatureDamage(damageFor(q), total, shot, cut, shield);
              const need = splashesToFinish(body, shield, dmg);
              const label = `${d.id} x${scale} cut${cut} ${shot.kind} ${q}`;
              expect(need, label).toBeLessThanOrEqual(shot.kind === 'lob' ? LOB_SPLASH_MAX : HIT_CAP.max);
              if (total < 2) continue;
              // The same walk the game does: shield splashes take a whole, body splashes `dmg`.
              let hp = body;
              let sh = shield;
              let before = sum(row(0, total));
              for (let k = 0; k < need; k++) {
                if (sh > 0) sh--;
                else hp = afterHit(hp, dmg);
                const now = sum(row(total - Math.max(0, hp) - sh, total));
                expect(now, `${label} splash ${k + 1}`).toBeLessThan(before);
                before = now;
              }
              expect(hp, label).toBeLessThanOrEqual(0);
              expect(before, `${label} row empty at death`).toBe(0);
            }
          // Never more drops than splashes it takes.
          if (total >= 2) expect(pipCount(total), d.id).toBeLessThanOrEqual(total);
        }
  });

  it('does the same for every swooper', () => {
    for (let idx = 0; idx < 25; idx++)
      for (const cut of [0, 1]) {
        const cap = swoopCap(idx, cut);
        for (const shot of SHOTS) {
          const w = swoopWeight(shot, cap, cut);
          let hits = 0;
          let n = 0;
          let before = sum(row(0, cap));
          while (hits < cap && n < 100) {
            hits = addSplash(hits, w, cap);
            n++;
            if (cap >= 2) {
              const now = sum(row(hits, cap));
              expect(now).toBeLessThan(before);
              before = now;
            }
          }
          expect(n, `place ${idx} ${shot.kind}`).toBeLessThanOrEqual(
            shot.kind === 'lob' ? LOB_SPLASH_MAX : HIT_CAP.max,
          );
        }
      }
  });
});
