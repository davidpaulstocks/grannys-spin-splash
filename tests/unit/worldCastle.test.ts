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
} from '../../src/r3d/worlds/castle/castle.data';
import { flameAt, gateLength, gateUp, peepAt } from '../../src/r3d/worlds/castle/castleRules';
import { CASTLE_RIG_IDS } from '../../src/r3d/worlds/castle/castle.rigs.data';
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
/** The gang that never touches the flags. */
const FLYERS = new Set(['cs_raven', 'cs_dragon', 'cs_book']);
const boxes = Object.entries(BOXES);
const set = setOf('castle');
const members = set?.members ?? [];

/** The clip names inside a glb. */
function clipsOf(file: string): string[] {
  const b = readFileSync(file);
  const json = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')) as {
    animations?: { name: string }[];
  };
  return (json.animations ?? []).map((a) => a.name);
}

describe("the Castle's stage", () => {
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

  it('stands only painted things between the far wall and the eye, and off the carpet', () => {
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

  it('hauls the gate up in clanks, holds it, and drops it far quicker', () => {
    const { upS, holdS, dropS } = LIFE.gate;
    expect(gateUp(-1)).toBe(0);
    let last = 0;
    for (let t = 0; t <= upS; t += 0.02) {
      expect(gateUp(t)).toBeGreaterThanOrEqual(last);
      last = gateUp(t);
    }
    expect(gateUp(upS + holdS / 2)).toBe(1);
    expect(dropS).toBeLessThan(upS / 2);
    expect(gateUp(gateLength())).toBe(0);
  });

  it('has the suit of armour look out and shut itself up again', () => {
    expect(peepAt(-1).open).toBe(0);
    expect(peepAt(LIFE.armour.forS / 2).open).toBe(1);
    expect(peepAt(LIFE.armour.forS).open).toBe(0);
    expect(peepAt(LIFE.armour.forS / 2).rattle).toBeCloseTo(0);
  });

  it('has its row in every table, and its own switch', () => {
    expect(STAGE_SWITCH.castle).toBe('castlestage');
    expect(Object.values(STAGE_SWITCH).filter((v) => v === 'castlestage')).toHaveLength(1);
    expect(inStagePlaces('castle')).toBe(true);
    expect(PLACE_STAGES.castle?.id).toBe('castle');
    expect(LIGHT_ROWS.castle?.time).toBe('dusk');
    expect(GROUNDED_PLACES).toContain('castle');
    expect(DEPTHFIRE_PLACES).toContain('castle');
  });
});

describe("the Castle's gang", () => {
  it('is ten, with one miniboss, each in its own motion class', () => {
    expect(members).toHaveLength(10);
    expect(members.filter((m) => m.role === 'miniboss')).toHaveLength(1);
    for (const m of members) {
      expect(m.id.startsWith('gang_cs_')).toBe(true);
      expect(m.hp).toBeLessThanOrEqual(3);
      expect(targetDef(m.id).hp).toBe(m.hp);
      expect(CLASS_OF[m.id], m.id).toBe(m.motion);
      expect(placeOfMember(m.id)).toBe('castle');
      expect(existsSync(`public/sprites/visitors/${m.art.id}.webp`), m.art.id).toBe(true);
    }
    expect(gangFor('castle', '', false)).toBe(true);
    expect(gangFor('castle', '?gang=0', true)).toBe(false);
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
    expect([...worn].sort()).toEqual([...CASTLE_RIG_IDS].sort());
    for (const id of CASTLE_RIG_IDS) {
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
    const rigged = specsByPicture('castle');
    const loot = new Set(set?.loot ?? []);
    for (const [place, , art] of PIECE_ROWS)
      if (place === 'castle' && 'id' in art && art.id !== 'golden_key')
        expect(rigged.has(art.id) || loot.has(art.id), art.id).toBe(true);
    // The key and the banner are still models of their own, and the bouncy crowd is the crown jewels.
    for (const id of [
      'golden_key',
      BIG_ONE_PICTURE.castle ?? '',
      BOUNCY_PICTURE.castle ?? '',
      ...loot,
    ])
      expect(bodyOf(`visitor_${id}`), id).toBeTruthy();
    expect(bodyOf('visitor_golden_key')?.id).toBe('golden_key');
  });
});

describe("the Castle's villain", () => {
  it('has a skeleton of his own with every move', () => {
    expect(BOSS_RIG_B.clank).toBe('clank_rig');
    expect(BOSS_KINDS_B.clank_rig).toBeTruthy();
    const file = 'public/r3d/creatures/clank_rig.glb';
    expect(statSync(file).size).toBeLessThanOrEqual(136 * KB);
    const clips = clipsOf(file);
    for (const c of ['idle', 'attack', 'throw', 'hit', 'dizzy', 'defeat', 'gloat'])
      expect(clips, c).toContain(c);
  });
});
