import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { BOSS_KINDS_B, BOSS_RIG_B } from '../../src/r3d/bossrig/bossB.data';
import { bodyOf } from '../../src/r3d/creatures/pictures';
import { RIG_IDS } from '../../src/r3d/rigged/rigged.data';
import { RIG_KINDS, RIG_OF_GANG } from '../../src/r3d/rigged/rigArt.data';
import { specsByPicture } from '../../src/r3d/rigged/rigSpec';
import {
  BOXES,
  CABLE,
  LIFE,
  MEADOW,
  PEAKS,
  SHEET,
  STREAM,
  THINGS_TALL,
  THINGS_WIDE,
} from '../../src/r3d/worlds/mountains/mountains.data';
import {
  bendAt,
  cabinAt,
  hang,
  litBy,
  peakPoint,
  smokeAt,
  snowOn,
} from '../../src/r3d/worlds/mountains/mtRules';
import { MOUNTAINS_RIG_IDS } from '../../src/r3d/worlds/mountains/mountains.rigs.data';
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
/** The gang that never touches the grass. */
const FLYERS = new Set(['mt_glider', 'mt_eagle']);
const boxes = Object.entries(BOXES);
const set = setOf('mountains');
const members = set?.members ?? [];

/** The clip names inside a glb. */
function clipsOf(file: string): string[] {
  const b = readFileSync(file);
  const json = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')) as {
    animations?: { name: string }[];
  };
  return (json.animations ?? []).map((a) => a.name);
}

describe("the Mountains' stage", () => {
  it('keeps every prop inside the atlas and off its neighbours', () => {
    for (const [a, [x, y, w, h]] of boxes) {
      expect(Math.min(x, y), a).toBeGreaterThanOrEqual(0);
      expect(x + w, a).toBeLessThanOrEqual(SHEET.w);
      expect(y + h, a).toBeLessThanOrEqual(SHEET.h);
      for (const [b, [bx, by, bw, bh]] of boxes) {
        if (a >= b) continue;
        expect(x + w <= bx || bx + bw <= x || y + h <= by || by + bh <= y, `${a} / ${b}`).toBe(
          true,
        );
      }
    }
  });

  it('stands only painted things, between the rim and the eye', () => {
    for (const p of [...THINGS_TALL, ...THINGS_WIDE]) {
      expect(Object.keys(BOXES)).toContain(p.prop);
      expect(p.z, p.prop).toBeGreaterThan(MEADOW.far);
      expect(p.z, p.prop).toBeLessThan(0);
      expect(p.h, p.prop).toBeGreaterThan(0);
    }
  });

  it('runs the stream through its own points, never narrowing to nothing', () => {
    for (const path of [STREAM.tall, STREAM.wide]) {
      expect(bendAt(path, 0).x).toBeCloseTo(path[0]?.[0] ?? NaN);
      expect(bendAt(path, 1).z).toBeCloseTo(path[path.length - 1]?.[1] ?? NaN, 2);
      let last = -Infinity;
      for (let t = 0; t <= 1; t += 0.02) {
        const b = bendAt(path, t);
        expect(b.w).toBeGreaterThan(0);
        expect(b.z).toBeGreaterThan(last);
        last = b.z;
      }
    }
  });

  it('lays snow on every summit and none on a foot, and folds the rock the same way each time', () => {
    for (const p of PEAKS) {
      expect(peakPoint(p, 0.4, 0)[1]).toBe(1);
      expect(peakPoint(p, 0.4, 1)[1]).toBe(0);
      expect(peakPoint(p, 0.4, 0.5)).toEqual(peakPoint(p, 0.4, 0.5));
      for (let a = -1.4; a <= 1.4; a += 0.2) {
        expect(snowOn(p, 0.1, a)).toBe(true);
        expect(snowOn(p, 1, a)).toBe(false);
      }
    }
    expect(litBy([-0.7, 0.4, 0.4])).toBeGreaterThan(litBy([0.9, 0, 0.4]));
  });

  it('hangs the rope between its ends, and sends every cabin there and back', () => {
    expect([hang(0), hang(0.5), hang(1)]).toEqual([0, 1, 0]);
    const n = 2;
    const { forS } = CABLE.cabins;
    for (let at = 0; at < forS; at += forS / 40)
      for (let i = 0; i < n; i++) {
        const c = cabinAt(at, i, n);
        expect(c.t).toBeGreaterThanOrEqual(0);
        expect(c.t).toBeLessThanOrEqual(1);
      }
    expect(cabinAt(forS * 0.25, 0, n).back).toBe(false);
    expect(cabinAt(forS * 0.75, 0, n).back).toBe(true);
    expect(cabinAt(0, 0, n).t).not.toBeCloseTo(cabinAt(0, 1, n).t);
  });

  it('lets smoke rise, spread and fade from nothing to nothing', () => {
    expect(smokeAt(0, 1).alpha).toBe(0);
    expect(smokeAt(1, 1).alpha).toBe(0);
    expect(smokeAt(0.4, 1).alpha).toBeGreaterThan(0);
    expect(smokeAt(0.8, 1).up).toBeGreaterThan(smokeAt(0.3, 1).up);
    expect(smokeAt(1, 1).size).toBeCloseTo(LIFE.smoke.grow[1]);
  });

  it('has its row in every table, and its own switch', () => {
    expect(STAGE_SWITCH.mountains).toBe('mountainsstage');
    expect(Object.values(STAGE_SWITCH).filter((v) => v === 'mountainsstage')).toHaveLength(1);
    expect(inStagePlaces('mountains')).toBe(true);
    expect(PLACE_STAGES.mountains?.id).toBe('mountains');
    expect(LIGHT_ROWS.mountains?.time).toBe('morning');
    expect(GROUNDED_PLACES).toContain('mountains');
    expect(DEPTHFIRE_PLACES).toContain('mountains');
  });
});

describe("the Mountains' gang", () => {
  it('is ten, with one miniboss, each in its own motion class', () => {
    expect(members).toHaveLength(10);
    expect(members.filter((m) => m.role === 'miniboss')).toHaveLength(1);
    for (const m of members) {
      expect(m.id.startsWith('gang_mt_')).toBe(true);
      expect(m.hp).toBeLessThanOrEqual(3);
      expect(targetDef(m.id).hp).toBe(m.hp);
      expect(CLASS_OF[m.id], m.id).toBe(m.motion);
      expect(placeOfMember(m.id)).toBe('mountains');
      expect(existsSync(`public/sprites/visitors/${m.art.id}.webp`), m.art.id).toBe(true);
    }
    expect(gangFor('mountains', '', false)).toBe(true);
    expect(gangFor('mountains', '?gang=0', true)).toBe(false);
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
    expect([...worn].sort()).toEqual([...MOUNTAINS_RIG_IDS].sort());
    for (const id of MOUNTAINS_RIG_IDS) {
      expect(RIG_IDS).toContain(id);
      expect(RIG_KINDS[id], id).toBeTruthy();
      const file = `public/r3d/creatures/${id}.glb`;
      expect(statSync(file).size, id).toBeLessThanOrEqual(64 * KB);
      const clips = clipsOf(file);
      for (const c of ['idle', 'hit', 'dizzy', 'defeat', 'attack']) expect(clips, id).toContain(c);
      for (const c of FLYERS.has(id) ? ['fly'] : ['walk', 'run']) expect(clips, id).toContain(c);
    }
  });

  it('puts a modelled body in every set piece and in the big surprises', () => {
    const rigged = specsByPicture('mountains');
    const shown = PIECE_ROWS.flatMap(([place, , art]) =>
      place === 'mountains' && 'id' in art ? [art.id as string] : [],
    );
    expect(shown.length).toBeGreaterThanOrEqual(3);
    for (const id of [
      ...shown,
      BIG_ONE_PICTURE.mountains ?? '',
      BOUNCY_PICTURE.mountains ?? '',
      ...(set?.loot ?? []),
    ])
      expect(rigged.has(id) || !!bodyOf(`visitor_${id}`), id).toBe(true);
  });
});

describe("the Mountains' villain", () => {
  it('has a skeleton of his own with every move', () => {
    expect(BOSS_RIG_B.grizzle).toBe('grizzle_rig');
    expect(BOSS_KINDS_B.grizzle_rig).toBeTruthy();
    const file = 'public/r3d/creatures/grizzle_rig.glb';
    expect(statSync(file).size).toBeLessThanOrEqual(136 * KB);
    const clips = clipsOf(file);
    for (const c of ['idle', 'attack', 'throw', 'hit', 'dizzy', 'defeat', 'gloat'])
      expect(clips, c).toContain(c);
  });
});
