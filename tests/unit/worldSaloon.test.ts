import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { BOSS_KINDS_B, BOSS_RIG_B } from '../../src/r3d/bossrig/bossB.data';
import { bodyOf } from '../../src/r3d/creatures/pictures';
import { RIG_IDS } from '../../src/r3d/rigged/rigged.data';
import { RIG_KINDS, RIG_OF_GANG } from '../../src/r3d/rigged/rigArt.data';
import { specsByPicture } from '../../src/r3d/rigged/rigSpec';
import {
  BOXES,
  FAR_TALL,
  FAR_WIDE,
  HOUSES_TALL,
  HOUSES_WIDE,
  LIFE,
  SHEET,
  THINGS_TALL,
  THINGS_WIDE,
} from '../../src/r3d/worlds/saloon/saloon.data';
import { doorSwing, weedAt } from '../../src/r3d/worlds/saloon/saloonLifeRules';
import { doorsOf, plotOf } from '../../src/r3d/worlds/saloon/saloonTown';
import { stageFor } from '../../src/r3d/diorama/dioramaRules';
import { SALOON_RIG_IDS } from '../../src/r3d/worlds/saloon/saloon.rigs.data';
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
const set = setOf('saloon');
const members = set?.members ?? [];

/** The clip names inside a glb. */
function clipsOf(file: string): string[] {
  const b = readFileSync(file);
  const json = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')) as {
    animations?: { name: string }[];
  };
  return (json.animations ?? []).map((a) => a.name);
}

describe("the Wild West's stage", () => {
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
      ...[...THINGS_TALL, ...THINGS_WIDE, ...FAR_TALL, ...FAR_WIDE].map((p) => p.prop),
      ...[...HOUSES_TALL, ...HOUSES_WIDE].flatMap((h) => [h.front, h.awning ?? '', h.skirt ?? '']),
      ...['planks', 'roof', 'deck', 'post'],
    ]);
    used.delete('');
    expect([...used].sort()).toEqual(boxes.map(([id]) => id).sort());
  });

  it('puts the saloon first, facing the street, its doors on the ground floor', () => {
    for (const [w, h, list] of [
      [390, 844, HOUSES_TALL],
      [1280, 720, HOUSES_WIDE],
    ] as const) {
      const s = stageFor(w, h, 900, -h * 0.1);
      expect(list[0]?.front).toBe('saloon');
      expect(list[0]?.turn).toBe(0);
      const p = list[0] as (typeof HOUSES_TALL)[number];
      const d = doorsOf(s, p);
      expect(d.left[0]).toBeLessThan(d.right[0]);
      expect(d.left[1] - d.h / 2).toBeGreaterThan(s.floorY);
      // A turned house looks to the middle of the street: its porch steps out toward it.
      for (const q of list.filter((v) => v.turn !== 0)) {
        const { at, x } = plotOf(s, q);
        expect(Math.abs(at(0, 0, 0.3)[0])).toBeLessThan(Math.abs(x));
        expect(at(0, 0, 0.3)[2]).toBeGreaterThan(at(0, 0, 0)[2]);
      }
    }
  });

  it('swings the doors shut again and rolls the tumbleweed right across', () => {
    expect(doorSwing(0)).toBe(0);
    expect(doorSwing(LIFE.doors.forS)).toBeCloseTo(0);
    let widest = 0;
    for (let t = 0; t < LIFE.doors.forS; t += 0.02) widest = Math.max(widest, Math.abs(doorSwing(t)));
    expect(widest).toBeGreaterThan(0.5);
    expect(widest).toBeLessThan(Math.PI / 2);
    expect(weedAt(0).across).toBe(-1);
    expect(weedAt(1).across).toBe(1);
    for (let t = 0; t <= 1; t += 0.01) {
      expect(weedAt(t).up).toBeGreaterThanOrEqual(0);
      expect(weedAt(t).up).toBeLessThanOrEqual(1);
    }
  });

  it('has its row in every table, and its own switch', () => {
    expect(STAGE_SWITCH.saloon).toBe('saloonstage');
    expect(Object.values(STAGE_SWITCH).filter((v) => v === 'saloonstage')).toHaveLength(1);
    expect(inStagePlaces('saloon')).toBe(true);
    expect(PLACE_STAGES.saloon?.id).toBe('saloon');
    expect(LIGHT_ROWS.saloon?.time).toBe('golden');
    expect(GROUNDED_PLACES).toContain('saloon');
    expect(DEPTHFIRE_PLACES).toContain('saloon');
  });
});

describe("the Wild West's gang", () => {
  it('is ten, with one miniboss, each in its own motion class', () => {
    expect(members).toHaveLength(10);
    expect(members.filter((m) => m.role === 'miniboss')).toHaveLength(1);
    for (const m of members) {
      expect(m.id.startsWith('gang_sa_')).toBe(true);
      expect(m.hp).toBeLessThanOrEqual(3);
      expect(targetDef(m.id).hp).toBe(m.hp);
      expect(CLASS_OF[m.id], m.id).toBe(m.motion);
      expect(placeOfMember(m.id)).toBe('saloon');
      expect(existsSync(`public/sprites/visitors/${m.art.id}.webp`), m.art.id).toBe(true);
    }
    expect(gangFor('saloon', '', false)).toBe(true);
    expect(gangFor('saloon', '?gang=0', true)).toBe(false);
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
    expect([...worn].sort()).toEqual([...SALOON_RIG_IDS].sort());
    for (const id of SALOON_RIG_IDS) {
      expect(RIG_IDS).toContain(id);
      expect(RIG_KINDS[id], id).toBeTruthy();
      const file = `public/r3d/creatures/${id}.glb`;
      expect(statSync(file).size, id).toBeLessThanOrEqual(64 * KB);
      const clips = clipsOf(file);
      for (const c of ['idle', 'hit', 'dizzy', 'defeat', 'attack']) expect(clips, id).toContain(c);
      for (const c of id === 'sa_buzzard' ? ['fly'] : ['walk', 'run']) expect(clips, id).toContain(c);
    }
  });

  it('puts a modelled body in every set piece and in the big surprise', () => {
    const rigged = specsByPicture('saloon');
    const loot = new Set(set?.loot ?? []);
    for (const [place, , art] of PIECE_ROWS)
      if (place === 'saloon' && 'id' in art && art.id !== 'golden_horseshoe')
        expect(rigged.has(art.id) || loot.has(art.id), art.id).toBe(true);
    // The giant swing doors and the bouncy crowd are bodies of the gang; the horseshoe is a model of its own.
    expect(rigged.has(BIG_ONE_PICTURE.saloon ?? '')).toBe(true);
    expect(rigged.has(BOUNCY_PICTURE.saloon ?? '')).toBe(true);
    expect(bodyOf('visitor_golden_horseshoe')?.id).toBe('golden_horseshoe');
  });
});

describe("the Wild West's villain", () => {
  it('has a skeleton of his own with every move', () => {
    expect(BOSS_RIG_B.bart).toBe('bart_rig');
    expect(BOSS_KINDS_B.bart_rig).toBeTruthy();
    const file = 'public/r3d/creatures/bart_rig.glb';
    expect(statSync(file).size).toBeLessThanOrEqual(136 * KB);
    const clips = clipsOf(file);
    for (const c of ['idle', 'attack', 'throw', 'hit', 'dizzy', 'defeat', 'gloat']) expect(clips, c).toContain(c);
  });
});
