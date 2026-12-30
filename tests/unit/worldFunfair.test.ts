import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { beforeEach, describe, expect, it } from 'vitest';

import { TARGET_DEFS, targetDef } from '../../src/scenes/carnival/targets.data';
import { GANG_SETS } from '../../src/scenes/carnival/worlds/gangSets';
import { gangFiller } from '../../src/scenes/carnival/gang/gangFiller';
import { gangTheme, mayShoot } from '../../src/scenes/carnival/gang/gangRules';
import { WAVE_THEMES } from '../../src/scenes/carnival/waves/waveThemes.data';
import { CREATURES } from '../../src/r3d/creatures/cast.data';
import { applyOverlay, overlayPlace, resetOverlay } from '../../src/r3d/worlds/overlay';
import { inStagePlaces } from '../../src/r3d/worlds/stagePlaces.data';
import { FUNFAIR_ROW } from '../../src/r3d/worlds/funfair/funfair.data';
import { FUNFAIR_COVER_BOXES, FUNFAIR_PROP_BOXES } from '../../src/r3d/worlds/funfair/propsAtlas.data';

const ROOT = join(__dirname, '..', '..');
const GANG = GANG_SETS.funfair;

describe('the overlay that stands a place up on the stage data', () => {
  const obj = { a: 1, b: 2 };
  const arr = [1, 2, 3];
  beforeEach(() => resetOverlay());
  it('replaces a place in, then gives the original back', () => {
    applyOverlay({ obj, arr }, 'fair', { obj: { c: 9 }, arr: [7] });
    expect(obj).toEqual({ c: 9 });
    expect(arr).toEqual([7]);
    expect(overlayPlace()).toBe('fair');
    applyOverlay({ obj, arr }, 'garden', null);
    expect(obj).toEqual({ a: 1, b: 2 });
    expect(arr).toEqual([1, 2, 3]);
  });
  it('keeps the original for a name the row leaves out', () => {
    applyOverlay({ obj, arr }, 'fair', { arr: [5] });
    expect(obj).toEqual({ a: 1, b: 2 });
    expect(arr).toEqual([5]);
  });
});

describe('the Funfair stage', () => {
  it('stands for the Funfair and the Garden, and for no place without a row', () => {
    expect(inStagePlaces('funfair')).toBe(true);
    expect(inStagePlaces('garden')).toBe(true);
    expect(inStagePlaces('kitchen')).toBe(true);
    expect(inStagePlaces('moon')).toBe(false);
  });
  it('has every picture, model and part its row names', () => {
    for (const path of Object.values(FUNFAIR_ROW.ART)) expect(existsSync(join(ROOT, 'public', path))).toBe(true);
    for (const f of [...FUNFAIR_ROW.TALL, ...FUNFAIR_ROW.WIDE]) expect(FUNFAIR_ROW.PARTS).toContain(f.part);
    for (const p of [...FUNFAIR_ROW.PROPS_TALL, ...FUNFAIR_ROW.PROPS_WIDE])
      expect(FUNFAIR_PROP_BOXES[p.prop]).toBeDefined();
    for (const id of Object.keys(FUNFAIR_ROW.COVER_PICS)) expect(FUNFAIR_COVER_BOXES[id === 'hedge' ? 'bush' : id]).toBeDefined();
    expect(FUNFAIR_ROW.FENCE.parts.every((p) => FUNFAIR_ROW.PARTS.includes(p))).toBe(true);
  });
});

describe("Ringmaster Grimm's Crew", () => {
  const ids = (GANG?.members ?? []).map((m) => m.id);
  it('is ten members with their own ids', () => {
    expect(ids.length).toBe(10);
    expect(new Set(ids).size).toBe(10);
    expect(ids.every((id) => id.startsWith('gang_ff_'))).toBe(true);
    const all = Object.values(GANG_SETS).flatMap((g) => g.members.map((m) => m.id));
    expect(new Set(all).size).toBe(all.length);
  });
  it('wears painted pictures that exist', () => {
    for (const m of GANG?.members ?? [])
      expect(existsSync(join(ROOT, 'public/sprites/visitors', `${m.art.id}.webp`))).toBe(true);
  });
  it('throws a gang pool for every wave theme, and only its own members or loot', () => {
    for (const t of WAVE_THEMES) {
      const row = GANG?.themes[t.id];
      expect(row, t.id).toBeDefined();
      for (const id of row?.pool ?? []) expect(ids.includes(id) || GANG?.loot.includes(id)).toBe(true);
      expect(gangTheme(t, 'funfair')?.pool).toEqual(row?.pool);
    }
  });
  it('has defs for everything it throws, and no singers or cute things in the pools', () => {
    for (const id of [...ids, ...(GANG?.loot ?? [])]) expect(() => targetDef(id)).not.toThrow();
    const cute = ['balloons', 'rubber_duck', 'candyfloss', 'balloon_dog', 'seagull', 'dodgem'];
    for (const row of Object.values(GANG?.themes ?? {}))
      for (const id of row.pool) expect(cute.includes(id)).toBe(false);
  });
  it('has one shooter, one mini-boss and a first minute of its gentlest', () => {
    expect(GANG?.shooters.length).toBe(1);
    expect(mayShoot('gang_ff_plug', 'funfair')).toBe(true);
    expect(mayShoot('gang_ff_chomp', 'funfair')).toBe(false);
    expect(GANG?.members.filter((m) => m.role === 'miniboss').length).toBe(1);
    const view = { instrumentsFree: 3, gold: 500 } as never;
    const early = gangFiller('funfair', 1, view, true) ?? [];
    expect(early.length).toBeGreaterThan(2);
    expect(early.every((d) => GANG?.early.includes(d.id))).toBe(true);
  });
  it('draws only its own members in its filler (not the Garden gang)', () => {
    const view = { instrumentsFree: 3, gold: 500 } as never;
    const now = gangFiller('funfair', 6, view, false) ?? [];
    expect(now.some((d) => d.id.startsWith('gang_ff_'))).toBe(true);
    expect(now.some((d) => d.id.startsWith('gang_') && !d.id.startsWith('gang_ff_'))).toBe(false);
    expect(TARGET_DEFS.length).toBeGreaterThan(0);
  });
  it('has a modelled body for each of the five it is modelled for', () => {
    for (const id of ['chatter_teeth', 'windup_mouse', 'rubber_chicken', 'dodgem', 'plug_imp']) {
      expect(CREATURES).toHaveProperty(id);
      expect(existsSync(join(ROOT, 'public/r3d/creatures', `${id}.glb`))).toBe(true);
    }
  });
});
