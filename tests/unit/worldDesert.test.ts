import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { BOSS_KINDS_B, BOSS_RIG_B } from '../../src/r3d/bossrig/bossB.data';
import { bodyOf } from '../../src/r3d/creatures/pictures';
import { RIG_IDS } from '../../src/r3d/rigged/rigged.data';
import { RIG_KINDS, RIG_OF_GANG } from '../../src/r3d/rigged/rigArt.data';
import { specsByPicture } from '../../src/r3d/rigged/rigSpec';
import {
  ARCH,
  BOXES,
  DUNES_TALL,
  DUNES_WIDE,
  LIFE,
  SHEET,
  SUN_AT,
  THINGS_TALL,
  THINGS_WIDE,
  TRACK,
} from '../../src/r3d/worlds/desert/desert.data';
import { archAt, roofAt } from '../../src/r3d/worlds/desert/desertCamp';
import { crest, flank, trackAt } from '../../src/r3d/worlds/desert/desertLand';
import { camelAt, crossed, ringAt, shimmerAt } from '../../src/r3d/worlds/desert/desertLifeRules';
import { desertGeometry } from '../../src/r3d/worlds/desert/desertSet';
import { splitIndex } from '../../src/r3d/look/life/env/envRules';
import { stageFor } from '../../src/r3d/diorama/dioramaRules';
import { DESERT_RIG_IDS } from '../../src/r3d/worlds/desert/desert.rigs.data';
import { PLACE_STAGES } from '../../src/r3d/worlds/placeStages';
import { STAGE_SWITCH, inStagePlaces } from '../../src/r3d/worlds/stagePlaces.data';
import { LIGHT_ROWS } from '../../src/r3d/light/lightRows.data';
import { DEPTHFIRE_PLACES } from '../../src/scenes/carnival/depthfire/depthfire.data';
import { gangFor } from '../../src/scenes/carnival/gang/gangSwitch';
import { CLASS_OF, GROUNDED_PLACES } from '../../src/scenes/carnival/grounded/grounded.data';
import { PIECE_ROWS } from '../../src/scenes/carnival/setpiece/setPieces.data';
import { TARGET_DEFS, targetDef } from '../../src/scenes/carnival/targets.data';
import { BIG_ONE_PICTURE, BOUNCY_PICTURE } from '../../src/scenes/carnival/waves/placeCast.data';
import { WAVE_THEMES } from '../../src/scenes/carnival/waves/waveThemes.data';
import { placeOfMember, setOf } from '../../src/scenes/carnival/worlds/gangSets';

const KB = 1024;
const boxes = Object.entries(BOXES);
const set = setOf('desert');
const members = set?.members ?? [];

/** The clip names inside a glb. */
function clipsOf(file: string): string[] {
  const b = readFileSync(file);
  const json = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')) as {
    animations?: { name: string }[];
  };
  return (json.animations ?? []).map((a) => a.name);
}

describe("the Desert's stage", () => {
  it('keeps every prop inside the atlas and off its neighbours', () => {
    for (const [a, [x, y, w, h]] of boxes) {
      expect(Math.min(x, y), a).toBeGreaterThanOrEqual(0);
      expect(x + w, a).toBeLessThanOrEqual(SHEET.w);
      expect(y + h, a).toBeLessThanOrEqual(SHEET.h);
      for (const [b, [bx, by, bw, bh]] of boxes) {
        if (a >= b) continue;
        expect(x + w <= bx || bx + bw <= x || y + h <= by || by + bh <= y, `${a} / ${b}`).toBe(true);
      }
    }
  });

  it('uses every painted thing, upright or sideways', () => {
    const used = new Set<string>([
      ...[...THINGS_TALL, ...THINGS_WIDE, SUN_AT.tall, SUN_AT.wide].map((p) => p.prop),
      ...['tent', 'valance', 'rock', 'stone', 'brick', 'print'],
    ]);
    expect([...used].sort()).toEqual(boxes.map(([id]) => id).sort());
  });

  it('builds a small whole set in every shape of view', () => {
    for (const [w, h] of [
      [390, 844],
      [820, 1180],
      [1280, 720],
    ] as const) {
      const g = desertGeometry(stageFor(w, h, 900, -h * 0.1), true);
      const at = g.getAttribute('position').array;
      expect([...at].every(Number.isFinite)).toBe(true);
      expect((g.getIndex()?.count ?? 0) / 3).toBeLessThan(4000);
    }
  });

  it('keeps every dune a hill, its crest inside it', () => {
    for (const d of [...DUNES_TALL, ...DUNES_WIDE])
      for (let v = 0; v <= 1; v += 0.05) {
        expect(crest(v, d.bend)).toBeGreaterThanOrEqual(-flank(v) - 1e-6);
        expect(crest(v, d.bend)).toBeLessThanOrEqual(flank(v) * 0.86 + 0.1);
      }
    expect(flank(0)).toBeCloseTo(1);
    expect(flank(1)).toBeCloseTo(0);
  });

  it('keeps the hole inside the arch, and the sun behind it', () => {
    for (let t = 0; t <= 1; t += 0.05) {
      const { out, hole } = archAt(t);
      expect(hole[1]).toBeLessThan(out[1] + 1e-6);
      expect(Math.abs(hole[0] - ARCH.hole.x)).toBeLessThan(Math.abs(out[0]) + 0.1);
    }
    for (const k of ['tall', 'wide'] as const) expect(Math.abs(SUN_AT[k].x - ARCH[k].x)).toBeLessThan(0.1);
  });

  it('swoops the tent in to its pole and leads the track to the dunes', () => {
    for (let v = 0.1; v <= 1; v += 0.1) {
      expect(roofAt(v).half).toBeLessThan(roofAt(v - 0.1).half);
      expect(roofAt(v).up).toBeGreaterThan(roofAt(v - 0.1).up);
    }
    const s = stageFor(390, 844, 900, -84);
    expect(trackAt(s, 0).z).toBeCloseTo(TRACK.from);
    expect(trackAt(s, TRACK.prints - 1).z).toBeCloseTo(TRACK.to);
  });

  it('walks the caravan right across, one behind the other, and lets a ring die away', () => {
    expect(camelAt(0, 0).across).toBeLessThan(-1);
    expect(camelAt(1, 5).across).toBeLessThan(camelAt(0, 5).across);
    expect(crossed(LIFE.caravan.crossS / 2)).toBe(false);
    expect(crossed(LIFE.caravan.crossS * 1.5)).toBe(true);
    expect(ringAt(1).alpha).toBe(0);
    expect(ringAt(1).size).toBeGreaterThan(ringAt(0).size);
    for (let t = 0; t < 20; t += 0.3) {
      expect(shimmerAt(t).alpha).toBeLessThan(1);
      expect(shimmerAt(t).tall).toBeGreaterThan(0.7);
    }
  });

  it('lets the caravan pass behind the arch and before the sky', () => {
    for (const [w, h] of [
      [390, 844],
      [820, 1180],
      [1280, 720],
    ] as const) {
      const s = stageFor(w, h, 900, -h * 0.1);
      const g = desertGeometry(s, true);
      const pos = g.getAttribute('position').array;
      const index = [...(g.getIndex()?.array ?? [])];
      const cut = splitIndex(pos, index, s.floorY, s.d, LIFE.caravan.z);
      const zOf = (i: number): number => (pos[(index[i] ?? 0) * 3 + 2] ?? 0) / s.d;
      expect(cut).toBeGreaterThan(index.length * 0.2);
      expect(zOf(cut)).toBeGreaterThan(ARCH.tall.z - 0.4);
      expect(zOf(cut)).toBeLessThan(ARCH.tall.z + 0.01);
    }
  });

  it('has its row in every table, and its own switch', () => {
    expect(STAGE_SWITCH.desert).toBe('desertstage');
    expect(Object.values(STAGE_SWITCH).filter((v) => v === 'desertstage')).toHaveLength(1);
    expect(inStagePlaces('desert')).toBe(true);
    expect(PLACE_STAGES.desert?.id).toBe('desert');
    expect(LIGHT_ROWS.desert?.time).toBe('golden');
    expect(GROUNDED_PLACES).toContain('desert');
    expect(DEPTHFIRE_PLACES).toContain('desert');
  });
});

describe("the Desert's gang", () => {
  it('is ten, with one miniboss, each in its own motion class', () => {
    expect(members).toHaveLength(10);
    expect(members.filter((m) => m.role === 'miniboss')).toHaveLength(1);
    for (const m of members) {
      expect(m.id.startsWith('gang_de_')).toBe(true);
      expect(m.hp).toBeLessThanOrEqual(3);
      expect(targetDef(m.id).hp).toBe(m.hp);
      expect(CLASS_OF[m.id], m.id).toBe(m.motion);
      expect(placeOfMember(m.id)).toBe('desert');
      expect(existsSync(`public/sprites/visitors/${m.art.id}.webp`), m.art.id).toBe(true);
    }
    expect(gangFor('desert', '', false)).toBe(true);
    expect(gangFor('desert', '?gang=0', true)).toBe(false);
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
    expect([...worn].sort()).toEqual([...DESERT_RIG_IDS].sort());
    for (const id of DESERT_RIG_IDS) {
      expect(RIG_IDS).toContain(id);
      expect(RIG_KINDS[id], id).toBeTruthy();
      const file = `public/r3d/creatures/${id}.glb`;
      expect(statSync(file).size, id).toBeLessThanOrEqual(64 * KB);
      const clips = clipsOf(file);
      for (const c of ['idle', 'hit', 'dizzy', 'defeat', 'attack']) expect(clips, id).toContain(c);
      for (const c of id === 'de_rug' || id === 'de_devil' ? ['fly'] : ['walk', 'run']) expect(clips, id).toContain(c);
    }
  });

  it('puts a modelled body in every set piece and in the big surprise', () => {
    const rigged = specsByPicture('desert');
    const loot = new Set(set?.loot ?? []);
    for (const [place, , art] of PIECE_ROWS)
      if (place === 'desert' && 'id' in art && art.id !== 'golden_lamp')
        expect(rigged.has(art.id) || loot.has(art.id), art.id).toBe(true);
    // The giant melon and the bouncy crowd are bodies of the gang; the lamp is a model of its own.
    expect(rigged.has(BIG_ONE_PICTURE.desert ?? '')).toBe(true);
    expect(rigged.has(BOUNCY_PICTURE.desert ?? '')).toBe(true);
    expect(bodyOf('visitor_golden_lamp')?.id).toBe('golden_lamp');
  });
});

describe("the Desert's villain", () => {
  it('has a skeleton of his own with every move', () => {
    expect(BOSS_RIG_B.sultan).toBe('sultan_rig');
    expect(BOSS_KINDS_B.sultan_rig).toBeTruthy();
    const file = 'public/r3d/creatures/sultan_rig.glb';
    expect(statSync(file).size).toBeLessThanOrEqual(136 * KB);
    const clips = clipsOf(file);
    for (const c of ['idle', 'attack', 'throw', 'hit', 'dizzy', 'defeat', 'gloat']) expect(clips, c).toContain(c);
  });
});
