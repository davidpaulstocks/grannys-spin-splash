import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { CREATURES } from '../../src/r3d/creatures/cast.data';
import { stageFor } from '../../src/r3d/diorama/dioramaRules';
import { dioramaAsked } from '../../src/r3d/diorama/dioramaFlag';
import { creatureHere } from '../../src/r3d/worlds/creatureOwners.data';
import { PLACE_STAGES, placeStage } from '../../src/r3d/worlds/placeStages';
import { inStagePlaces, STAGE_PLACES } from '../../src/r3d/worlds/stagePlaces.data';
import {
  COUNTER,
  HANGING,
  LYING,
  ON_FLOOR,
  ON_TOP,
  UPPER,
  WINDOW,
} from '../../src/r3d/worlds/kitchen/kitchen.data';
import { kitchenGeometry } from '../../src/r3d/worlds/kitchen/kitchenGeometry';
import {
  KITCHEN_BOXES,
  KITCHEN_SPRITES,
  SHEET_H,
  SHEET_W,
} from '../../src/r3d/worlds/kitchen/kitchenSheet.data';
import { KITCHEN_GANG, KITCHEN_SET } from '../../src/scenes/carnival/worlds/kitchenGang.data';
import { GANG_SETS, memberOf, setOf } from '../../src/scenes/carnival/worlds/gangSets';
import { REGULAR_IDS } from '../../src/scenes/carnival/regulars';
import { gangFiller } from '../../src/scenes/carnival/gang/gangFiller';
import { gangTheme, mayShoot } from '../../src/scenes/carnival/gang/gangRules';
import { gangFor } from '../../src/scenes/carnival/gang/gangSwitch';
import { WAVE_THEMES } from '../../src/scenes/carnival/waves/waveThemes.data';
import { targetDef } from '../../src/scenes/carnival/targets.data';
import { CLASS_OF } from '../../src/scenes/carnival/grounded/grounded.data';

describe('the places that stand in 3D', () => {
  it('has a row for every place but the Garden', () => {
    for (const p of STAGE_PLACES.filter((q) => q !== 'garden')) {
      expect(placeStage(p), p).toBeDefined();
      expect(inStagePlaces(p)).toBe(true);
    }
    expect(Object.keys(PLACE_STAGES).every((p) => inStagePlaces(p))).toBe(true);
    expect(inStagePlaces('moon')).toBe(false);
  });

  it('asks for the diorama in the Kitchen only behind the test link', () => {
    expect(dioramaAsked('?diorama=1', true)).toBe(true);
    expect(dioramaAsked('', true)).toBe(false);
  });
});

describe("the Kitchen's sheet", () => {
  it('fits its canvas with a gap between every picture', () => {
    for (const [name, [x, y, w, h]] of Object.entries(KITCHEN_BOXES)) {
      expect(x + w, name).toBeLessThanOrEqual(SHEET_W);
      expect(y + h, name).toBeLessThanOrEqual(SHEET_H);
    }
    expect(Object.keys(KITCHEN_BOXES)).toHaveLength(KITCHEN_SPRITES.length);
  });

  it('has every picture the set asks for', () => {
    const names = [
      ...COUNTER.modules,
      ...UPPER.modules,
      ...ON_TOP.map((t) => t.name),
      ...ON_FLOOR.map((t) => t.name),
      ...LYING.map((t) => t.name),
      ...HANGING.items.map((t) => t.name),
      'window',
      'clock',
      'rail',
      'steam',
      'mouse',
      'hole',
    ];
    for (const n of names) expect(KITCHEN_BOXES[n], n).toBeDefined();
    expect(WINDOW.z).toBeLessThan(0);
  });
});

describe("the Kitchen's geometry", () => {
  for (const [w, h] of [
    [390, 844],
    [1280, 720],
    [820, 1180],
  ] as const) {
    it(`builds a finite set at ${w}x${h}`, () => {
      const s = stageFor(w, h, 1400, -h * 0.3);
      for (const full of [true, false]) {
        const g = kitchenGeometry(s, full);
        const at = g.getAttribute('position').array as Float32Array;
        expect(at.length).toBeGreaterThan(300);
        expect(at.every((v) => Number.isFinite(v))).toBe(true);
        expect(g.getIndex()?.count ?? 0).toBeGreaterThan(300);
      }
    });
  }

  it('is lighter on a slow device', () => {
    const s = stageFor(390, 844, 1400, -250);
    expect(kitchenGeometry(s, false).getIndex()?.count ?? 0).toBeLessThan(
      kitchenGeometry(s, true).getIndex()?.count ?? 0,
    );
  });
});

describe("the Kitchen's gang", () => {
  it('has ten members with their own ids and a role each', () => {
    expect(KITCHEN_GANG).toHaveLength(10);
    const ids = KITCHEN_GANG.map((m) => m.id);
    expect(new Set(ids).size).toBe(10);
    expect(ids.every((i) => i.startsWith('gang_k_'))).toBe(true);
    for (const m of KITCHEN_GANG) expect(targetDef(m.id)).toBeDefined();
  });

  it('wears painted pictures that exist', () => {
    for (const m of KITCHEN_GANG) {
      if (m.art.type === 'regular') expect(REGULAR_IDS).toContain(m.art.id);
      const file =
        m.art.type === 'regular'
          ? `public/sprites/visitors/${m.art.id}.webp`
          : `public/sprites/visitors/${m.art.id}.webp`;
      expect(existsSync(file), file).toBe(true);
    }
  });

  it('throws only its own through every wave theme, and only its plug may shoot', () => {
    const ids = new Set(KITCHEN_GANG.map((m) => m.id).concat(KITCHEN_SET.loot));
    for (const t of WAVE_THEMES) {
      const own = gangTheme(t, 'kitchen', true);
      if (!own) continue;
      for (const id of own.pool) expect(ids.has(id), `${t.id}: ${id}`).toBe(true);
    }
    for (const id of Object.keys(KITCHEN_SET.themes))
      for (const p of KITCHEN_SET.themes[id]?.pool ?? []) expect(ids.has(p), p).toBe(true);
    expect(mayShoot('gang_k_plug', 'kitchen', true)).toBe(true);
    expect(mayShoot('gang_k_pot', 'kitchen', true)).toBe(false);
  });

  it('gives its filler only its own members and loot, gentlest first', () => {
    const early = gangFiller('kitchen', 1, { instrumentsFree: 3, gold: 200 }, true, true) ?? [];
    expect(early.length).toBeGreaterThan(1);
    expect(early.every((d) => KITCHEN_SET.early.includes(d.id))).toBe(true);
    const later = gangFiller('kitchen', 6, { instrumentsFree: 3, gold: 200 }, false, true) ?? [];
    expect(later.every((d) => d.id.startsWith('gang_k_') || KITCHEN_SET.loot.includes(d.id))).toBe(
      true,
    );
    expect(later.some((d) => d.id.startsWith('gang_k_'))).toBe(true);
    expect(later.some((d) => d.id === 'gang_pip')).toBe(false);
  });

  it('is on for the Kitchen and the Garden and keeps each gang apart', () => {
    expect(gangFor('kitchen', '', true)).toBe(true);
    expect(gangFor('garden', '', true)).toBe(true);
    expect(gangFor('mountains', '', true)).toBe(false);
    expect(setOf('kitchen')?.members).toBe(KITCHEN_GANG);
    expect(memberOf('gang_k_mop')?.role).toBe('miniboss');
    expect(memberOf('gang_pip')?.role).toBe('fodder');
    expect(Object.keys(GANG_SETS)).toEqual(expect.arrayContaining(['garden', 'kitchen']));
  });

  it('is classed for the ground by its own ids', () => {
    for (const m of KITCHEN_GANG) expect(CLASS_OF[m.id], m.id).toBe(m.motion);
  });

  it("wears the chef's red neckerchief, not the crow's purple", () => {
    expect(KITCHEN_SET.colours.cloth).not.toBe(GANG_SETS.garden?.colours.cloth);
  });
});

describe("the Kitchen's 3D models", () => {
  it('has one for every picture the crew wears, and keeps them to the Kitchen', () => {
    for (const m of KITCHEN_GANG) {
      if (m.art.type !== 'regular') continue;
      expect(Object.hasOwn(CREATURES, m.art.id), m.art.id).toBe(true);
      expect(existsSync(`public/r3d/creatures/${m.art.id}.glb`), m.art.id).toBe(true);
      expect(creatureHere(m.art.id, 'kitchen')).toBe(true);
      expect(creatureHere(m.art.id, 'garden')).toBe(false);
    }
    expect(creatureHere('gnome', 'garden')).toBe(true);
    expect(creatureHere('gnome', 'kitchen')).toBe(true);
  });
});
