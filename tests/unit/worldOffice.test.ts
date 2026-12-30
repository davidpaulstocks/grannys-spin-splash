import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { bodyOf } from '../../src/r3d/creatures/pictures';
import { RIG_IDS } from '../../src/r3d/rigged/rigged.data';
import { RIG_KINDS, RIG_OF_GANG } from '../../src/r3d/rigged/rigArt.data';
import { specsByPicture } from '../../src/r3d/rigged/rigSpec';
import {
  OFFICE_BOXES,
  OFFICE_FLAT,
  OFFICE_PARAM,
  OFFICE_SCREENS,
  OFFICE_SIZE,
  OFFICE_TALL,
  OFFICE_WIDE,
} from '../../src/r3d/worlds/office/office.data';
import { OFFICE_RIG_IDS } from '../../src/r3d/worlds/office/office.rigs.data';
import { PLACE_STAGES } from '../../src/r3d/worlds/placeStages';
import { STAGE_SWITCH, inStagePlaces } from '../../src/r3d/worlds/stagePlaces.data';
import { LIGHT_ROWS } from '../../src/r3d/light/lightRows.data';
import { DEPTHFIRE_PLACES } from '../../src/scenes/carnival/depthfire/depthfire.data';
import { gangFor } from '../../src/scenes/carnival/gang/gangSwitch';
import { CLASS_OF, GROUNDED_PLACES } from '../../src/scenes/carnival/grounded/grounded.data';
import { PIECE_ROWS } from '../../src/scenes/carnival/setpiece/setPieces.data';
import { TARGET_DEFS, targetDef } from '../../src/scenes/carnival/targets.data';
import { BIG_ONE_PICTURE } from '../../src/scenes/carnival/waves/placeCast.data';
import { WAVE_THEMES } from '../../src/scenes/carnival/waves/waveThemes.data';
import { placeOfMember, setOf } from '../../src/scenes/carnival/worlds/gangSets';

const KB = 1024;
const boxes = Object.entries(OFFICE_BOXES);
const set = setOf('office');
const members = set?.members ?? [];

/** The clip names inside a glb. */
function clipsOf(file: string): string[] {
  const b = readFileSync(file);
  const json = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')) as {
    animations?: { name: string }[];
  };
  return (json.animations ?? []).map((a) => a.name);
}

describe("the Office's stage", () => {
  it('keeps every prop inside the atlas and off its neighbours', () => {
    for (const [a, [x, y, w, h]] of boxes) {
      expect(Math.min(x, y), a).toBeGreaterThanOrEqual(0);
      expect(x + w, a).toBeLessThanOrEqual(OFFICE_SIZE.w);
      expect(y + h, a).toBeLessThanOrEqual(OFFICE_SIZE.h);
      for (const [b, [bx, by, bw, bh]] of boxes) {
        if (a >= b) continue;
        expect(x + w <= bx || bx + bw <= x || y + h <= by || by + bh <= y, `${a} / ${b}`).toBe(true);
      }
    }
  });

  it('stands the same furniture upright and sideways, all of it painted', () => {
    const kinds = (l: typeof OFFICE_TALL): string[] => [...new Set(l.map((p) => p.prop))].sort();
    // The whiteboard only fits between the windows sideways.
    expect([...kinds(OFFICE_TALL), 'board'].sort()).toEqual(kinds(OFFICE_WIDE));
    const used = new Set<string>([...kinds(OFFICE_WIDE), ...OFFICE_SCREENS.parts]);
    expect([...used].sort()).toEqual(boxes.map(([id]) => id).sort());
    for (const id of OFFICE_FLAT) expect(used.has(id), id).toBe(true);
  });

  it('has its row in every table, and its own switch', () => {
    expect(STAGE_SWITCH.office).toBe(OFFICE_PARAM);
    expect(Object.values(STAGE_SWITCH).filter((v) => v === OFFICE_PARAM)).toHaveLength(1);
    expect(inStagePlaces('office')).toBe(true);
    expect(PLACE_STAGES.office?.id).toBe('office');
    expect(LIGHT_ROWS.office?.time).toBe('morning');
    expect(GROUNDED_PLACES).toContain('office');
    expect(DEPTHFIRE_PLACES).toContain('office');
  });
});

describe("the Office's gang", () => {
  it('is ten, with one miniboss, each in its own motion class', () => {
    expect(members).toHaveLength(10);
    expect(members.filter((m) => m.role === 'miniboss')).toHaveLength(1);
    for (const m of members) {
      expect(m.id.startsWith('gang_of_')).toBe(true);
      expect(m.hp).toBeLessThanOrEqual(3);
      expect(targetDef(m.id).hp).toBe(m.hp);
      expect(CLASS_OF[m.id], m.id).toBe(m.motion);
      expect(placeOfMember(m.id)).toBe('office');
      expect(existsSync(`public/sprites/visitors/${m.art.id}.webp`), m.art.id).toBe(true);
    }
    expect(gangFor('office', '', false)).toBe(true);
    expect(gangFor('office', '?gang=0', true)).toBe(false);
  });

  it('throws only its gang and loot in every theme', () => {
    const ok = new Set([...members.map((m) => m.id), ...(set?.loot ?? [])]);
    for (const t of WAVE_THEMES) {
      const row = set?.themes[t.id];
      expect(row, t.id).toBeTruthy();
      for (const id of [...(row?.pool ?? []), row?.icon ?? '', ...(row?.lead ? [row.lead] : [])])
        expect(ok.has(id), id).toBe(true);
    }
    for (const id of set?.loot ?? []) expect(TARGET_DEFS.some((d) => d.id === id)).toBe(true);
  });

  it('gives every member a skeleton nobody else wears, light enough and with every clip', () => {
    const worn = members.map((m) => RIG_OF_GANG[m.id]?.rig);
    expect([...worn].sort()).toEqual([...OFFICE_RIG_IDS].sort());
    for (const id of OFFICE_RIG_IDS) {
      expect(RIG_IDS).toContain(id);
      expect(RIG_KINDS[id], id).toBeTruthy();
      const file = `public/r3d/creatures/${id}.glb`;
      expect(statSync(file).size, id).toBeLessThanOrEqual(64 * KB);
      const clips = clipsOf(file);
      for (const c of ['idle', 'hit', 'dizzy', 'defeat', 'attack']) expect(clips, id).toContain(c);
      for (const c of id === 'of_plane' ? ['fly'] : ['walk', 'run']) expect(clips, id).toContain(c);
    }
  });

  it('puts a modelled body in every set piece and in the big surprise', () => {
    const rigged = specsByPicture('office');
    const loot = new Set(set?.loot ?? []);
    for (const [place, , art] of PIECE_ROWS)
      if (place === 'office' && 'id' in art) expect(rigged.has(art.id) || loot.has(art.id), art.id).toBe(true);
    // The doughnut is a thing with a model of its own, not the giant in a doughnut's picture.
    const big = BIG_ONE_PICTURE.office ?? '';
    expect(rigged.has(big)).toBe(false);
    expect(bodyOf(`surp_big_${big}`)?.id).toBe('doughnut');
  });
});
