import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { BOSS_RIG_B } from '../../src/r3d/bossrig/bossB.data';
import { bodyOf } from '../../src/r3d/creatures/pictures';
import { stageFor } from '../../src/r3d/diorama/dioramaRules';
import { LIGHT_ROWS } from '../../src/r3d/light/lightRows.data';
import { RIG_IDS } from '../../src/r3d/rigged/rigged.data';
import { RIG_KINDS, RIG_OF_GANG } from '../../src/r3d/rigged/rigArt.data';
import { specsByPicture } from '../../src/r3d/rigged/rigSpec';
import { CAR_BOXES, CAR_FLAT, CAR_SIZE, CAR_TALL, CAR_WIDE, DASH, PASSING, ROAD, VIEW_BOXES, VIEW_SIZE } from '../../src/r3d/worlds/car/car.data';
import { CAR_RIG_IDS } from '../../src/r3d/worlds/car/car.rigs.data';
import { cabinOf, carGeometry } from '../../src/r3d/worlds/car/carGeometry';
import { acrossAt, alongAt, bendAt, middleAt, passing, rowAt, swing } from '../../src/r3d/worlds/car/roadRules';
import { PLACE_STAGES } from '../../src/r3d/worlds/placeStages';
import { STAGE_SWITCH, inStagePlaces } from '../../src/r3d/worlds/stagePlaces.data';
import { DEPTHFIRE_PLACES } from '../../src/scenes/carnival/depthfire/depthfire.data';
import { gangFor } from '../../src/scenes/carnival/gang/gangSwitch';
import { CLASS_OF, GROUNDED_PLACES } from '../../src/scenes/carnival/grounded/grounded.data';
import { PIECE_ROWS } from '../../src/scenes/carnival/setpiece/setPieces.data';
import { TARGET_DEFS, targetDef } from '../../src/scenes/carnival/targets.data';
import { BIG_ONE_PICTURE, BOUNCY_PICTURE } from '../../src/scenes/carnival/waves/placeCast.data';
import { WAVE_THEMES } from '../../src/scenes/carnival/waves/waveThemes.data';
import { placeOfMember, setOf } from '../../src/scenes/carnival/worlds/gangSets';

const KB = 1024;
const set = setOf('car');
const members = set?.members ?? [];
const VIEWS = [stageFor(720, 1558, 1900, -110), stageFor(1280, 720, 900, -130)];

/** The clip names inside a glb. */
function clipsOf(file: string): string[] {
  const b = readFileSync(file);
  const json = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')) as {
    animations?: { name: string }[];
  };
  return (json.animations ?? []).map((a) => a.name);
}

describe("the Car's stage", () => {
  it.each([
    ['cabin', CAR_BOXES, CAR_SIZE],
    ['outside', VIEW_BOXES, VIEW_SIZE],
  ] as const)('keeps every thing of the %s inside its atlas and off its neighbours', (_, table, size) => {
    const boxes = Object.entries(table);
    for (const [a, [x, y, w, h]] of boxes) {
      expect(Math.min(x, y), a).toBeGreaterThanOrEqual(0);
      expect(x + w, a).toBeLessThanOrEqual(size.w);
      expect(y + h, a).toBeLessThanOrEqual(size.h);
      for (const [b, [bx, by, bw, bh]] of boxes) {
        if (a >= b) continue;
        expect(x + w <= bx || bx + bw <= x || y + h <= by || by + bh <= y, `${a} / ${b}`).toBe(true);
      }
    }
  });

  it('stands the same things upright and sideways, all of it painted', () => {
    const kinds = (l: typeof CAR_TALL): string[] => [...new Set(l.map((p) => p.prop))].sort();
    expect(kinds(CAR_TALL)).toEqual(kinds(CAR_WIDE));
    const used = new Set<string>([...kinds(CAR_WIDE), ...DASH.map((d) => d.prop), 'seat_l', 'seat_r', 'console', 'gear']);
    expect([...used].sort()).toEqual(Object.keys(CAR_BOXES).sort());
    for (const id of CAR_FLAT) expect(used.has(id), id).toBe(true);
  });

  it('is a closed cabin: the glass between the dashboard and the roof, the skyline in it, and one light mesh', () => {
    for (const s of VIEWS) {
      const c = cabinOf(s);
      expect(c.deckY).toBeGreaterThan(s.floorY);
      expect(c.roofY).toBeGreaterThan(c.deckY);
      expect(s.eyeY).toBeGreaterThan(c.deckY);
      const g = carGeometry(s, true);
      expect((g.getIndex()?.count ?? 0) / 3).toBeLessThan(900);
      for (const v of g.getAttribute('position').array) expect(Number.isFinite(v)).toBe(true);
      expect(carGeometry(s, false).getIndex()?.count ?? 0).toBeLessThan(g.getIndex()?.count ?? 0);
    }
  });

  it('has its row in every table, and its own switch', () => {
    expect(STAGE_SWITCH.car).toBe('carstage');
    expect(Object.values(STAGE_SWITCH).filter((v) => v === 'carstage')).toHaveLength(1);
    expect(inStagePlaces('car')).toBe(true);
    expect(PLACE_STAGES.car?.id).toBe('car');
    expect(LIGHT_ROWS.car?.time).toBe('golden');
    expect(GROUNDED_PLACES).toContain('car');
    expect(DEPTHFIRE_PLACES).toContain('car');
    expect(BOSS_RIG_B.rev).toBe('rev_rig');
  });
});

describe('the road in the windscreen', () => {
  it('bends within reach and lies still at the foot of the glass', () => {
    for (let t = 0; t < 60; t += 0.7) expect(Math.abs(bendAt(t))).toBeLessThanOrEqual(1);
    expect(middleAt(1, 1)).toBe(0);
    expect(acrossAt(0, 1, 0.8)).toBeCloseTo(0.5);
    expect(acrossAt(ROAD.half, 1, 0)).toBeCloseTo(0.5 + ROAD.share / 2);
  });

  it('has rows from the skyline to the foot, and runs toward the eye', () => {
    expect(rowAt(ROAD.rows)).toBeCloseTo(1);
    for (let i = 0; i < ROAD.rows; i++) expect(rowAt(i + 1)).toBeGreaterThan(rowAt(i));
    // A mark on the road keeps its place in the picture as it comes nearer.
    expect(alongAt(1 / 3, 2)).toBeCloseTo(alongAt(1 / 2, 3));
  });

  it('sends every sign by, the farthest drawn first, never all on top of each other', () => {
    for (const gone of [0, 3.3, 41, 1000.5]) {
      const list = passing(gone);
      expect(list).toHaveLength(PASSING.length);
      for (let i = 1; i < list.length; i++) expect(list[i]?.p ?? 0).toBeGreaterThan(list[i - 1]?.p ?? 1);
    }
  });

  it('lets the pine come to rest', () => {
    let a = 0.8;
    let v = 0;
    for (let i = 0; i < 1200; i++) [a, v] = swing(a, v, 0, 1 / 60, 26, 1.5);
    expect(Math.abs(a)).toBeLessThan(0.01);
  });
});

describe("the Car's gang", () => {
  it('is ten, with one miniboss, each in its own motion class', () => {
    expect(members).toHaveLength(10);
    expect(new Set(members.map((m) => m.art.id)).size).toBe(10);
    expect(members.filter((m) => m.role === 'miniboss')).toHaveLength(1);
    for (const m of members) {
      expect(m.id.startsWith('gang_car_')).toBe(true);
      expect(m.hp).toBeLessThanOrEqual(3);
      expect(targetDef(m.id).hp).toBe(m.hp);
      expect(CLASS_OF[m.id], m.id).toBe(m.motion);
      expect(placeOfMember(m.id)).toBe('car');
      expect(existsSync(`public/sprites/visitors/${m.art.id}.webp`), m.art.id).toBe(true);
    }
    expect(gangFor('car', '', false)).toBe(true);
    expect(gangFor('car', '?gang=0', true)).toBe(false);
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
    expect([...worn].sort()).toEqual([...CAR_RIG_IDS].sort());
    for (const id of CAR_RIG_IDS) {
      expect(RIG_IDS).toContain(id);
      expect(RIG_KINDS[id], id).toBeTruthy();
      const file = `public/r3d/creatures/${id}.glb`;
      expect(statSync(file).size, id).toBeLessThanOrEqual(64 * KB);
      const clips = clipsOf(file);
      for (const c of ['idle', 'hit', 'dizzy', 'defeat', 'attack']) expect(clips, id).toContain(c);
      for (const c of id === 'ca_map' ? ['fly'] : ['walk', 'run']) expect(clips, id).toContain(c);
    }
  });

  it('puts a modelled body in every set piece and in the big surprise', () => {
    const rigged = specsByPicture('car');
    const loot = new Set(set?.loot ?? []);
    for (const [place, , art] of PIECE_ROWS)
      if (place === 'car' && 'id' in art) expect(rigged.has(art.id) || loot.has(art.id), art.id).toBe(true);
    // The bumblebee is a thing with a model of its own; the bouncer wears the map's body.
    expect(bodyOf(`surp_big_${BIG_ONE_PICTURE.car ?? ''}`)?.id).toBe('bumblebee');
    expect(rigged.has(BOUNCY_PICTURE.car ?? '')).toBe(true);
  });
});
