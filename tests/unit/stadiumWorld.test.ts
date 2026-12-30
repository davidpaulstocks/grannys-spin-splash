import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { RIG_IDS } from '../../src/r3d/rigged/rigged.data';
import { RIG_KINDS, RIG_OF_GANG } from '../../src/r3d/rigged/rigArt.data';
import { specsByPicture } from '../../src/r3d/rigged/rigSpec';
import { readBoss } from '../../src/r3d/bossrig/bossB';
import { PLACE_STAGES } from '../../src/r3d/worlds/placeStages';
import {
  ADS,
  BOXES,
  CROWDS,
  SHEET,
  THINGS_TALL,
  THINGS_WIDE,
} from '../../src/r3d/worlds/stadium/stadium.data';
import { STADIUM_AIR } from '../../src/r3d/worlds/stadium/stadiumGate.data';
import { stadiumGeometry } from '../../src/r3d/worlds/stadium/stadiumSet';
import { STADIUM_RIG_OF_GANG } from '../../src/r3d/worlds/stadium/stadiumRigs.data';
import { inStagePlaces } from '../../src/r3d/worlds/stagePlaces.data';
import { GANG_IDS } from '../../src/scenes/carnival/gang/gangDefs';
import { gangFiller } from '../../src/scenes/carnival/gang/gangFiller';
import {
  gangExits,
  gangTheme,
  lessonDef,
  mayShoot,
} from '../../src/scenes/carnival/gang/gangRules';
import { CLASS_OF } from '../../src/scenes/carnival/grounded/grounded.data';
import { targetDef } from '../../src/scenes/carnival/targets.data';
import { WAVE_THEMES } from '../../src/scenes/carnival/waves/waveThemes.data';
import { setOf } from '../../src/scenes/carnival/worlds/gangSets';

const boxes = Object.entries(BOXES);
const row = setOf('stadium');
const gltf = (
  id: string,
): { json: { animations: { name: string }[]; skins: { joints: number[] }[] }; bytes: number } => {
  const f = readFileSync(`public/r3d/creatures/${id}.glb`);
  return { json: JSON.parse(f.subarray(20, 20 + f.readUInt32LE(12)).toString()), bytes: f.length };
};

describe("the Football Stadium's stage", () => {
  it('keeps every prop inside its sheet, and never two on one pixel', () => {
    for (const [a, [ax, ay, aw, ah]] of boxes) {
      expect(ax + aw, a).toBeLessThanOrEqual(SHEET.w);
      expect(ay + ah, a).toBeLessThanOrEqual(SHEET.h);
      for (const [b, [bx, by, bw, bh]] of boxes)
        if (a < b)
          expect(
            ax + aw <= bx || bx + bw <= ax || ay + ah <= by || by + bh <= ay,
            `${a} / ${b}`,
          ).toBe(true);
    }
  });

  it('stands only painted things, the same ones upright and sideways', () => {
    for (const id of [
      ...ADS,
      ...CROWDS,
      ...THINGS_TALL.map((p) => p.prop),
      ...THINGS_WIDE.map((p) => p.prop),
    ])
      expect(Object.hasOwn(BOXES, id), id).toBe(true);
    expect(THINGS_TALL.map((p) => p.prop).sort()).toEqual(THINGS_WIDE.map((p) => p.prop).sort());
  });

  it('is on the registry with a floor, an evening sky and no leaf shade', () => {
    expect(inStagePlaces('stadium')).toBe(true);
    expect(Object.keys(PLACE_STAGES)).toContain('stadium');
    expect(STADIUM_AIR.DAPPLE).toBeNull();
    expect(typeof stadiumGeometry).toBe('function');
  });
});

describe('the Football Stadium gang', () => {
  it('is ten of Referee Red-Card, each its own rig, a motion class and 1 to 3 hits', () => {
    expect(row?.members).toHaveLength(10);
    const rigs = new Set<string>();
    for (const m of row?.members ?? []) {
      expect(m.id.startsWith('gang_st_')).toBe(true);
      expect(GANG_IDS).toContain(m.id);
      expect(targetDef(m.id).hp).toBe(m.hp);
      expect(CLASS_OF[m.id]).toBe(m.motion);
      const spec = RIG_OF_GANG[m.id];
      expect(spec, m.id).toBeDefined();
      if (!spec) continue;
      rigs.add(spec.rig);
      expect(RIG_IDS).toContain(spec.rig);
      expect(RIG_KINDS[spec.rig]).toBeDefined();
      expect(spec.motion === 'fly').toBe(m.motion === 'fly' || m.motion === 'hover');
    }
    expect(rigs.size).toBe(10);
  });

  it('answers every wave theme from its own gang and gold', () => {
    const ok = new Set([...(row?.members.map((m) => m.id) ?? []), ...(row?.loot ?? [])]);
    for (const t of WAVE_THEMES) {
      const themed = gangTheme(t, 'stadium', true);
      for (const id of [themed?.icon ?? '', ...(themed?.pool ?? [])])
        expect(ok.has(id), `${t.id} ${id}`).toBe(true);
    }
    const view = { instrumentsFree: 3, gold: 200 };
    for (const n of [1, 9])
      for (const d of gangFiller('stadium', n, view, n === 1, true) ?? []) {
        expect(ok.has(d.id), d.id).toBe(true);
        expect(d.id).not.toBe('gang_st_hand');
      }
  });

  it('lets only the whistle shoot, and teaches with its own stand-ins', () => {
    for (const m of row?.members ?? [])
      expect(mayShoot(m.id, 'stadium', true)).toBe(m.id === 'gang_st_whistle');
    expect(gangExits('gang_st_hand', 'giant')).not.toBeNull();
    expect(lessonDef('rubber_duck', 'stadium', true)).toBe('gang_st_ball');
  });

  it('dresses the set pieces in the same bodies: the foam hand and the hedgehog', () => {
    const by = specsByPicture('stadium');
    expect(by.get('foam_hand')?.rig).toBe('st_hand');
    expect(by.get('hedgehog')?.rig).toBe('st_keeper');
    expect(specsByPicture('garden').has('foam_hand')).toBe(false);
  });

  it('carries every clip its way of moving asks for, inside a gang member’s limits', () => {
    for (const [id, { rig, motion }] of Object.entries(STADIUM_RIG_OF_GANG)) {
      const { json, bytes } = gltf(rig);
      const own = motion === 'fly' ? ['fly'] : ['run', 'walk'];
      expect(json.animations.map((a) => a.name).sort(), id).toEqual(
        ['attack', 'defeat', 'dizzy', 'hit', 'idle', ...own].sort(),
      );
      expect(json.skins[0]?.joints.length, id).toBeLessThanOrEqual(12);
      expect(bytes, id).toBeLessThanOrEqual(64 * 1024);
    }
  });
});

describe('Referee Red-Card', () => {
  it('has his body for each of his pictures', () => {
    for (const [pose, face] of [
      ['idle', 'ok'],
      ['windup', 'wind'],
      ['hurt', 'hit'],
      ['defeated', 'sad'],
    ] as const) {
      const read = readBoss(`visitor_referee_${pose}`);
      expect(read?.spec.rig).toBe('referee_rig');
      expect(read?.face).toBe(face);
    }
  });
});
