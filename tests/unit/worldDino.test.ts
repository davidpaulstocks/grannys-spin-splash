import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { BOSS_KINDS_B, BOSS_RIG_B } from '../../src/r3d/bossrig/bossB.data';
import { bodyOf } from '../../src/r3d/creatures/pictures';
import { RIG_IDS } from '../../src/r3d/rigged/rigged.data';
import { RIG_KINDS, RIG_OF_GANG } from '../../src/r3d/rigged/rigArt.data';
import { specsByPicture } from '../../src/r3d/rigged/rigSpec';
import {
  BOXES,
  LIFE,
  LINES,
  RIVER,
  SHEET,
  THINGS_TALL,
  THINGS_WIDE,
  VOLCANO,
} from '../../src/r3d/worlds/dino/dino.data';
import { eggRock, puffAt, riverAt } from '../../src/r3d/worlds/dino/dinoRules';
import { coneOf } from '../../src/r3d/worlds/dino/dinoVolcano';
import { seenAt, stageFor } from '../../src/r3d/diorama/dioramaRules';
import { DINO_RIG_IDS } from '../../src/r3d/worlds/dino/dino.rigs.data';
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
const set = setOf('dino');
const members = set?.members ?? [];

/** The clip names inside a glb. */
function clipsOf(file: string): string[] {
  const b = readFileSync(file);
  const json = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')) as {
    animations?: { name: string }[];
  };
  return (json.animations ?? []).map((a) => a.name);
}

describe("Dinosaur Valley's stage", () => {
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
      ...[...THINGS_TALL, ...THINGS_WIDE].map((p) => p.prop),
      ...Object.keys(LINES),
      ...['frond', 'trunk'],
    ]);
    expect([...used].sort()).toEqual(boxes.map(([id]) => id).sort());
  });

  it('keeps the volcano whole on a phone and on a desk, its lip under the bar at the top', () => {
    for (const [w, h] of [
      [390, 844],
      [1280, 720],
    ] as const) {
      const s = stageFor(w, h, 900, -h * 0.1);
      const c = coneOf(s);
      const k = seenAt(c.z / s.d);
      expect(Math.abs(c.x * k) + c.h * VOLCANO.lip * k).toBeLessThan(w / 2);
      expect(c.h * k).toBeLessThan(h * 0.2);
    }
  });

  it('runs the river down from the volcano to the side of the valley without turning back up it', () => {
    for (const path of [RIVER.tall, RIVER.wide]) {
      expect(riverAt(path, 0).z).toBeCloseTo(path[0][1]);
      expect(riverAt(path, 1).x).toBeCloseTo(path[path.length - 1]?.[0] ?? 0, 2);
      let last = -Infinity;
      for (let t = 0; t <= 1; t += 0.02) {
        const p = riverAt(path, t);
        expect(p.z).toBeGreaterThanOrEqual(last);
        expect(p.w).toBeGreaterThan(0);
        last = p.z;
      }
      // It leaves the picture at the side, over the play plane's far half.
      expect(riverAt(path, 1).x).toBeGreaterThan(1.2);
    }
  });

  it('breathes softly and lets the egg settle', () => {
    expect(puffAt(0, 1).alpha).toBe(0);
    expect(puffAt(1, 1).alpha).toBeCloseTo(0);
    for (let t = 0; t < 1; t += 0.05) expect(puffAt(t + 0.05, 2).up).toBeGreaterThan(puffAt(t, 2).up);
    expect(eggRock(-1)).toBe(0);
    expect(eggRock(LIFE.egg.forS + 0.01)).toBe(0);
    for (let t = 0; t < LIFE.egg.forS; t += 0.01) expect(Math.abs(eggRock(t))).toBeLessThan(0.3);
  });

  it('has its row in every table, and its own switch', () => {
    expect(STAGE_SWITCH.dino).toBe('dinostage');
    expect(Object.values(STAGE_SWITCH).filter((v) => v === 'dinostage')).toHaveLength(1);
    expect(inStagePlaces('dino')).toBe(true);
    expect(PLACE_STAGES.dino?.id).toBe('dino');
    expect(LIGHT_ROWS.dino?.time).toBe('golden');
    expect(GROUNDED_PLACES).toContain('dino');
    expect(DEPTHFIRE_PLACES).toContain('dino');
  });
});

describe("Dinosaur Valley's gang", () => {
  it('is ten, with one miniboss, each in its own motion class', () => {
    expect(members).toHaveLength(10);
    expect(members.filter((m) => m.role === 'miniboss')).toHaveLength(1);
    for (const m of members) {
      expect(m.id.startsWith('gang_di_')).toBe(true);
      expect(m.hp).toBeLessThanOrEqual(3);
      expect(targetDef(m.id).hp).toBe(m.hp);
      expect(CLASS_OF[m.id], m.id).toBe(m.motion);
      expect(placeOfMember(m.id)).toBe('dino');
      expect(existsSync(`public/sprites/visitors/${m.art.id}.webp`), m.art.id).toBe(true);
    }
    expect(gangFor('dino', '', false)).toBe(true);
    expect(gangFor('dino', '?gang=0', true)).toBe(false);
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
    expect([...worn].sort()).toEqual([...DINO_RIG_IDS].sort());
    for (const id of DINO_RIG_IDS) {
      expect(RIG_IDS).toContain(id);
      expect(RIG_KINDS[id], id).toBeTruthy();
      const file = `public/r3d/creatures/${id}.glb`;
      expect(statSync(file).size, id).toBeLessThanOrEqual(64 * KB);
      const clips = clipsOf(file);
      for (const c of ['idle', 'hit', 'dizzy', 'defeat', 'attack']) expect(clips, id).toContain(c);
      for (const c of id === 'di_ptero' ? ['fly'] : ['walk', 'run']) expect(clips, id).toContain(c);
    }
  });

  it('puts a modelled body in every set piece and in the big surprise', () => {
    const rigged = specsByPicture('dino');
    const loot = new Set(set?.loot ?? []);
    for (const [place, , art] of PIECE_ROWS)
      if (place === 'dino' && 'id' in art && art.id !== 'amber_gem')
        expect(rigged.has(art.id) || loot.has(art.id), art.id).toBe(true);
    // The giant fern and the bouncy crowd are bodies of the gang; the amber is a model of its own.
    expect(rigged.has(BIG_ONE_PICTURE.dino ?? '')).toBe(true);
    expect(rigged.has(BOUNCY_PICTURE.dino ?? '')).toBe(true);
    expect(bodyOf('visitor_amber_gem')?.id).toBe('amber_gem');
  });
});

describe("Dinosaur Valley's villain", () => {
  it('has a skeleton of his own with every move', () => {
    expect(BOSS_RIG_B.rumble).toBe('rumble_rig');
    expect(BOSS_KINDS_B.rumble_rig).toBeTruthy();
    const file = 'public/r3d/creatures/rumble_rig.glb';
    expect(statSync(file).size).toBeLessThanOrEqual(136 * KB);
    const clips = clipsOf(file);
    for (const c of ['idle', 'attack', 'throw', 'hit', 'dizzy', 'defeat', 'gloat']) expect(clips, c).toContain(c);
  });
});
