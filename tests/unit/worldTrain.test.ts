import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { seenAt, stageFor } from '../../src/r3d/diorama/dioramaRules';
import { eyeDistance } from '../../src/r3d/project';
import { RIG_IDS } from '../../src/r3d/rigged/rigged.data';
import { RIG_KINDS, RIG_OF_GANG } from '../../src/r3d/rigged/rigArt.data';
import { specsByPicture } from '../../src/r3d/rigged/rigSpec';
import {
  BAY,
  BAY_PROPS,
  COUNTRY,
  TRAIN_BOXES,
  TRAIN_FLAT,
  TRAIN_SIZE,
  TRAIN_TALL,
  TRAIN_WIDE,
} from '../../src/r3d/worlds/train/train.data';
import { TRAIN_RIG_IDS } from '../../src/r3d/worlds/train/train.rigs.data';
import { baysOf, tunnelAt } from '../../src/r3d/worlds/train/trainRules';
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
const boxes = Object.entries(TRAIN_BOXES);
const set = setOf('train');
const members = set?.members ?? [];

/** The clip names inside a glb. */
function clipsOf(file: string): string[] {
  const b = readFileSync(file);
  const json = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')) as {
    animations?: { name: string }[];
  };
  return (json.animations ?? []).map((a) => a.name);
}

describe("the Train's stage", () => {
  it('keeps every prop inside the atlas and off its neighbours', () => {
    for (const [a, [x, y, w, h]] of boxes) {
      expect(Math.min(x, y), a).toBeGreaterThanOrEqual(0);
      expect(x + w, a).toBeLessThanOrEqual(TRAIN_SIZE.w);
      expect(y + h, a).toBeLessThanOrEqual(TRAIN_SIZE.h);
      for (const [b, [bx, by, bw, bh]] of boxes) {
        if (a >= b) continue;
        expect(x + w <= bx || bx + bw <= x || y + h <= by || by + bh <= y, `${a} / ${b}`).toBe(true);
      }
    }
  });

  it('stands the same furniture upright and sideways, all of it painted', () => {
    const kinds = (l: typeof TRAIN_TALL): string[] => [...new Set(l.map((p) => p.prop))].sort();
    expect(kinds(TRAIN_TALL)).toEqual(kinds(TRAIN_WIDE));
    const used = new Set<string>([...kinds(TRAIN_WIDE), ...BAY_PROPS]);
    expect([...used].sort()).toEqual(boxes.map(([id]) => id).sort());
    for (const id of TRAIN_FLAT) expect(used.has(id), id).toBe(true);
  });

  it('has its row in every table, and its own switch', () => {
    expect(STAGE_SWITCH.train).toBe('trainstage');
    expect(Object.values(STAGE_SWITCH).filter((v) => v === 'trainstage')).toHaveLength(1);
    expect(inStagePlaces('train')).toBe(true);
    expect(PLACE_STAGES.train?.id).toBe('train');
    expect(LIGHT_ROWS.train?.time).toBe('golden');
    expect(GROUNDED_PLACES).toContain('train');
    expect(DEPTHFIRE_PLACES).toContain('train');
  });
});

describe("the Train's gang", () => {
  it('is ten, with one miniboss, each in its own motion class', () => {
    expect(members).toHaveLength(10);
    expect(members.filter((m) => m.role === 'miniboss')).toHaveLength(1);
    for (const m of members) {
      expect(m.id.startsWith('gang_tr_')).toBe(true);
      expect(m.hp).toBeLessThanOrEqual(3);
      expect(targetDef(m.id).hp).toBe(m.hp);
      expect(CLASS_OF[m.id], m.id).toBe(m.motion);
      expect(placeOfMember(m.id)).toBe('train');
      expect(existsSync(`public/sprites/visitors/${m.art.id}.webp`), m.art.id).toBe(true);
    }
    expect(gangFor('train', '', false)).toBe(true);
    expect(gangFor('train', '?gang=0', true)).toBe(false);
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
    expect([...worn].sort()).toEqual([...TRAIN_RIG_IDS].sort());
    for (const id of TRAIN_RIG_IDS) {
      expect(RIG_IDS).toContain(id);
      expect(RIG_KINDS[id], id).toBeTruthy();
      const file = `public/r3d/creatures/${id}.glb`;
      expect(statSync(file).size, id).toBeLessThanOrEqual(64 * KB);
      const clips = clipsOf(file);
      for (const c of ['idle', 'hit', 'dizzy', 'defeat', 'attack']) expect(clips, id).toContain(c);
      for (const c of id === 'tr_pigeon' || id === 'tr_puff' ? ['fly'] : ['walk', 'run']) expect(clips, id).toContain(c);
    }
  });

  it('puts a modelled body in every set piece and in the big surprise', () => {
    const rigged = specsByPicture('train');
    const loot = new Set(set?.loot ?? []);
    for (const [place, , art] of PIECE_ROWS)
      if (place === 'train' && 'id' in art) expect(rigged.has(art.id) || loot.has(art.id), art.id).toBe(true);
    // The big surprise is the pile of cases, worn by the miniboss.
    expect(rigged.has(BIG_ONE_PICTURE.train ?? '')).toBe(true);
  });
});

describe('the carriage', () => {
  const stages = ([[720, 1558], [720, 1280], [1040, 1280], [1280, 720], [1560, 720]] as const).map(([w, h]) => stageFor(w, h, eyeDistance(h), h / 2 - h * (h > w ? 0.6 : 0.68)));

  it('fills the back wall with bays from edge to edge, two windows either side of the middle upright', () => {
    for (const s of stages) {
      const { unit, at, z } = baysOf(s);
      const seen = (x: number): number => x * seenAt(z / s.d);
      expect(seen(Math.max(...at) + unit / 2)).toBeGreaterThan(s.width / 2);
      expect(seen(Math.min(...at) - unit / 2)).toBeLessThan(-s.width / 2);
      at.slice(1).forEach((x, i) => expect(x - (at[i] ?? 0)).toBeCloseTo(unit, 3));
      expect(at.some((x) => Math.abs(x) < 1)).toBe(!s.tall);
    }
  });

  it('goes into a tunnel now and then, all the way, and comes out again', () => {
    const T = COUNTRY.tunnel;
    expect(tunnelAt(0)).toBe(0);
    expect(tunnelAt(T.first + T.lasts / 2)).toBeCloseTo(1, 5);
    expect(tunnelAt(T.first + T.lasts + T.ease * 2)).toBe(0);
    expect(tunnelAt(T.first + T.every + T.lasts / 2)).toBeCloseTo(1, 5);
    for (let t = 0; t < 80; t += 0.05) {
      const k = tunnelAt(t);
      expect(k >= 0 && k <= 1).toBe(true);
      expect(Math.abs(tunnelAt(t + 0.05) - k)).toBeLessThan(0.4);
    }
  });

  it('keeps the glass clear of the seats, the table and the rack', () => {
    const { x0, x1, y0, y1 } = BAY.glass;
    expect(x0).toBeGreaterThan(0.122);
    expect(x1).toBeLessThan(1 - 0.122);
    expect(y0).toBeGreaterThan(BAY.rail);
    expect(y1).toBeLessThan(BAY.rack);
  });
});
