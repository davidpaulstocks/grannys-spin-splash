import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { RIG_IDS } from '../../src/r3d/rigged/rigged.data';
import { RIG_KINDS, RIG_OF_GANG } from '../../src/r3d/rigged/rigArt.data';
import { specsByPicture } from '../../src/r3d/rigged/rigSpec';
import { readBoss } from '../../src/r3d/bossrig/bossB';
import { PLACE_STAGES } from '../../src/r3d/worlds/placeStages';
import {
  BOXES,
  BUSHES_TALL,
  BUSHES_WIDE,
  SHEET,
  THINGS_TALL,
  THINGS_WIDE,
  TREES_TALL,
  TREES_WIDE,
} from '../../src/r3d/worlds/cricket/cricket.data';
import { stageFor } from '../../src/r3d/diorama/dioramaRules';
import { CRICKET_AIR } from '../../src/r3d/worlds/cricket/cricketAir.data';
import { cricketGeometry } from '../../src/r3d/worlds/cricket/cricketSet';
import { CRICKET_RIG_OF_GANG } from '../../src/r3d/worlds/cricket/cricketRigs.data';
import { inStagePlaces, STAGE_SWITCH } from '../../src/r3d/worlds/stagePlaces.data';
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
const row = setOf('cricket');
const gltf = (
  id: string,
): { json: { animations: { name: string }[]; skins: { joints: number[] }[] }; bytes: number } => {
  const f = readFileSync(`public/r3d/creatures/${id}.glb`);
  return { json: JSON.parse(f.subarray(20, 20 + f.readUInt32LE(12)).toString()), bytes: f.length };
};

describe("the Cricket Pitch's stage", () => {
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
    const pairs = [
      [THINGS_TALL, THINGS_WIDE],
      [TREES_TALL, TREES_WIDE],
      [BUSHES_TALL, BUSHES_WIDE],
    ] as const;
    for (const [tall, wide] of pairs) {
      for (const p of [...tall, ...wide]) expect(Object.hasOwn(BOXES, p.prop), p.prop).toBe(true);
      const ids = (l: typeof tall): string[] => [...new Set(l.map((p) => p.prop as string))].sort();
      for (const id of ids(tall)) expect(ids(wide)).toContain(id);
    }
  });

  it('builds one sound mesh either way up, smaller on a slow device', () => {
    for (const [w, h] of [
      [720, 1560],
      [1280, 720],
    ] as const) {
      const s = stageFor(w, h, 1400, -h * 0.18);
      const [all, few] = [cricketGeometry(s, true), cricketGeometry(s, false)];
      const at = all.getAttribute('position');
      const index = all.getIndex();
      expect([...at.array].every(Number.isFinite)).toBe(true);
      expect(Math.max(...(index?.array ?? []))).toBeLessThan(at.count);
      expect((index?.count ?? 0) / 3).toBeLessThan(1500);
      expect(few.getAttribute('position').count).toBeLessThan(at.count);
    }  });

  it('is on the registry with a switch of its own and the trees’ shade on the grass', () => {
    expect(inStagePlaces('cricket')).toBe(true);
    expect(Object.keys(PLACE_STAGES)).toContain('cricket');
    expect(STAGE_SWITCH['cricket']).toBe('cricketstage');
    expect(CRICKET_AIR.DAPPLE).not.toBeNull();
  });
});

describe('the Cricket Pitch gang', () => {
  it('is ten Sticky Wickets, each its own rig, a motion class and 1 to 3 hits', () => {
    expect(row?.members).toHaveLength(10);
    const rigs = new Set<string>();
    for (const m of row?.members ?? []) {
      expect(m.id.startsWith('gang_cr_')).toBe(true);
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
      const themed = gangTheme(t, 'cricket', true);
      for (const id of [themed?.icon ?? '', ...(themed?.pool ?? [])])
        expect(ok.has(id), `${t.id} ${id}`).toBe(true);
    }
    const view = { instrumentsFree: 3, gold: 200 };
    for (const n of [1, 9])
      for (const d of gangFiller('cricket', n, view, n === 1, true) ?? []) {
        expect(ok.has(d.id), d.id).toBe(true);
        expect(d.id).not.toBe('gang_cr_duck');
      }
  });

  it('lets only the urn shoot, and teaches with its own stand-ins', () => {
    for (const m of row?.members ?? [])
      expect(mayShoot(m.id, 'cricket', true)).toBe(m.id === 'gang_cr_urn');
    expect(gangExits('gang_cr_duck', 'giant')).not.toBeNull();
    expect(lessonDef('rubber_duck', 'cricket', true)).toBe('gang_cr_ball');
  });

  it('dresses the set pieces in the same bodies: the bat, the duck, the scone, the mole and the covers', () => {
    const by = specsByPicture('cricket');
    for (const [picture, rig] of [
      ['cricket_bat', 'cr_bat'],
      ['mallard', 'cr_duck'],
      ['scone', 'cr_scone'],
      ['mole', 'cr_glove'],
      ['pitch_cover', 'cr_roller'],
    ] as const)
      expect(by.get(picture)?.rig).toBe(rig);
    expect(specsByPicture('garden').has('mallard')).toBe(false);
  });

  it('carries every clip its way of moving asks for, inside a gang member’s limits', () => {
    for (const [id, { rig, motion }] of Object.entries(CRICKET_RIG_OF_GANG)) {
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

describe('Sir Howzat', () => {
  it('has his body for each of his pictures', () => {
    for (const [pose, face] of [
      ['idle', 'ok'],
      ['windup', 'wind'],
      ['hurt', 'hit'],
      ['defeated', 'sad'],
    ] as const) {
      const read = readBoss(`visitor_howzat_${pose}`);
      expect(read?.spec.rig).toBe('howzat_rig');
      expect(read?.face).toBe(face);
    }
  });
});
