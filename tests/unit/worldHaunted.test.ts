import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { BOSS_KINDS_B, BOSS_RIG_B } from '../../src/r3d/bossrig/bossB.data';
import { bodyOf } from '../../src/r3d/creatures/pictures';
import { RIG_IDS } from '../../src/r3d/rigged/rigged.data';
import { RIG_KINDS, RIG_OF_GANG } from '../../src/r3d/rigged/rigArt.data';
import { specsByPicture } from '../../src/r3d/rigged/rigSpec';
import {
  BOXES,
  HALL,
  LIFE,
  SHEET,
  THINGS_TALL,
  THINGS_WIDE,
} from '../../src/r3d/worlds/haunted/haunted.data';
import {
  blinks,
  cloudX,
  flameAt,
  gazeAt,
  moonlight,
  strikeAt,
} from '../../src/r3d/worlds/haunted/hauntedRules';
import { HAUNTED_RIG_IDS } from '../../src/r3d/worlds/haunted/haunted.rigs.data';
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
/** The gang that never touches the floor. */
const FLYERS = new Set(['ha_sheet', 'ha_bat', 'ha_tea']);
const boxes = Object.entries(BOXES);
const set = setOf('haunted');
const members = set?.members ?? [];

/** The clip names inside a glb. */
function clipsOf(file: string): string[] {
  const b = readFileSync(file);
  const json = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')) as {
    animations?: { name: string }[];
  };
  return (json.animations ?? []).map((a) => a.name);
}

describe("the Haunted House's stage", () => {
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

  it('stands only painted things between the far wall and the eye, and off the middle of the floor', () => {
    for (const p of [...THINGS_TALL, ...THINGS_WIDE]) {
      expect(Object.keys(BOXES)).toContain(p.prop);
      expect(p.z, p.prop).toBeGreaterThan(HALL.back);
      expect(p.z, p.prop).toBeLessThan(HALL.near);
      expect(Math.abs(p.x), p.prop).toBeGreaterThan(0.19);
    }
  });

  it('never lets two flames burn in step, nor one go out', () => {
    for (let t = 0; t < 12; t += 0.07) {
      const a = flameAt(0, t);
      for (const v of [a.tall, a.wide, a.light]) expect(v).toBeGreaterThan(0.5);
      expect(a.tall).toBeLessThan(1.25);
      expect(Math.abs(a.lean)).toBeLessThan(0.2);
      expect(a.light).toBeLessThanOrEqual(1);
    }
    expect(flameAt(0, 3).tall).not.toBeCloseTo(flameAt(1, 3).tall, 3);
  });

  it('dims the moonlight as a cloud crosses, and never puts it out', () => {
    let [lo, hi] = [2, 0];
    for (let t = 0; t < 240; t += 0.25) {
      const m = moonlight(t);
      lo = Math.min(lo, m);
      hi = Math.max(hi, m);
      for (const i of [0, 1]) expect(Math.abs(cloudX(i, t))).toBeLessThanOrEqual(2.1);
    }
    expect(lo).toBeCloseTo(LIFE.cloud.left, 1);
    expect(hi).toBe(1);
  });

  it("has the clock's spook pop out and go in again", () => {
    expect(strikeAt(-1).up).toBe(0);
    expect(strikeAt(LIFE.clock.forS / 2).up).toBeCloseTo(1);
    expect(strikeAt(LIFE.clock.forS).up).toBe(0);
  });

  it('turns the portraits toward a splash, never past the edge of the eye', () => {
    const [x, y] = gazeAt(100, 100, 400, 500);
    expect(x).toBeGreaterThan(0);
    // Lower on the view is down.
    expect(y).toBeLessThan(0);
    expect(Math.hypot(x, y)).toBeLessThanOrEqual(1.0001);
    expect(gazeAt(5, 5, 5, 5)).toEqual([0, 0]);
    const shut = Array.from({ length: 370 }, (_, i) => blinks(0, i / 10)).filter(Boolean).length;
    expect(shut).toBeGreaterThan(4);
    expect(shut).toBeLessThan(40);
  });

  it('has its row in every table, and its own switch', () => {
    expect(STAGE_SWITCH.haunted).toBe('hauntedstage');
    expect(Object.values(STAGE_SWITCH).filter((v) => v === 'hauntedstage')).toHaveLength(1);
    expect(inStagePlaces('haunted')).toBe(true);
    expect(PLACE_STAGES.haunted?.id).toBe('haunted');
    expect(LIGHT_ROWS.haunted?.time).toBe('dusk');
    expect(GROUNDED_PLACES).toContain('haunted');
    expect(DEPTHFIRE_PLACES).toContain('haunted');
  });
});

describe("the Haunted House's gang", () => {
  it('is ten, with one miniboss, each in its own motion class', () => {
    expect(members).toHaveLength(10);
    expect(members.filter((m) => m.role === 'miniboss')).toHaveLength(1);
    for (const m of members) {
      expect(m.id.startsWith('gang_ha_')).toBe(true);
      expect(m.hp).toBeLessThanOrEqual(3);
      expect(targetDef(m.id).hp).toBe(m.hp);
      expect(CLASS_OF[m.id], m.id).toBe(m.motion);
      expect(placeOfMember(m.id)).toBe('haunted');
      expect(existsSync(`public/sprites/visitors/${m.art.id}.webp`), m.art.id).toBe(true);
    }
    expect(gangFor('haunted', '', false)).toBe(true);
    expect(gangFor('haunted', '?gang=0', true)).toBe(false);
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
    expect([...worn].sort()).toEqual([...HAUNTED_RIG_IDS].sort());
    for (const id of HAUNTED_RIG_IDS) {
      expect(RIG_IDS).toContain(id);
      expect(RIG_KINDS[id], id).toBeTruthy();
      const file = `public/r3d/creatures/${id}.glb`;
      expect(statSync(file).size, id).toBeLessThanOrEqual(64 * KB);
      const clips = clipsOf(file);
      for (const c of ['idle', 'hit', 'dizzy', 'defeat', 'attack']) expect(clips, id).toContain(c);
      for (const c of FLYERS.has(id) ? ['fly'] : ['walk', 'run']) expect(clips, id).toContain(c);
    }
  });

  it('puts a modelled body in every set piece and in the big surprise', () => {
    const rigged = specsByPicture('haunted');
    const loot = new Set(set?.loot ?? []);
    for (const [place, , art] of PIECE_ROWS)
      if (place === 'haunted' && 'id' in art && art.id !== 'golden_sweet')
        expect(rigged.has(art.id) || loot.has(art.id), art.id).toBe(true);
    // The sweet is a model of its own; the big surprise and the bouncy crowd wear the gang's bodies.
    for (const id of ['golden_sweet', ...loot]) expect(bodyOf(`visitor_${id}`), id).toBeTruthy();
    for (const id of [BIG_ONE_PICTURE.haunted ?? '', BOUNCY_PICTURE.haunted ?? ''])
      expect(rigged.has(id), id).toBe(true);
    expect(bodyOf('visitor_golden_sweet')?.id).toBe('golden_sweet');
  });
});

describe("the Haunted House's villain", () => {
  it('has a skeleton of his own with every move', () => {
    expect(BOSS_RIG_B.boohoo).toBe('boohoo_rig');
    expect(BOSS_KINDS_B.boohoo_rig).toBeTruthy();
    const file = 'public/r3d/creatures/boohoo_rig.glb';
    expect(statSync(file).size).toBeLessThanOrEqual(136 * KB);
    const clips = clipsOf(file);
    for (const c of ['idle', 'attack', 'throw', 'hit', 'dizzy', 'defeat', 'gloat'])
      expect(clips, c).toContain(c);
  });
});
