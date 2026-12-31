import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { BOSS_KINDS_B, BOSS_RIG_B } from '../../src/r3d/bossrig/bossB.data';
import { bodyOf } from '../../src/r3d/creatures/pictures';
import { RIG_IDS } from '../../src/r3d/rigged/rigged.data';
import { RIG_KINDS, RIG_OF_GANG } from '../../src/r3d/rigged/rigArt.data';
import { specsByPicture } from '../../src/r3d/rigged/rigSpec';
import {
  BOXES,
  SHEET,
  THINGS_TALL,
  THINGS_WIDE,
  WAVES,
} from '../../src/r3d/worlds/beach/beach.data';
import { foamEdge, shoreZ, waveAt, waveZ } from '../../src/r3d/worlds/beach/shoreRules';
import { BEACH_RIG_IDS } from '../../src/r3d/worlds/beach/beach.rigs.data';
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
/** The gang that never touches the sand. */
const FLYERS = new Set(['be_pelican', 'be_jelly', 'be_brolly', 'be_towel']);
const boxes = Object.entries(BOXES);
const set = setOf('beach');
const members = set?.members ?? [];

/** The clip names inside a glb. */
function clipsOf(file: string): string[] {
  const b = readFileSync(file);
  const json = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')) as {
    animations?: { name: string }[];
  };
  return (json.animations ?? []).map((a) => a.name);
}

describe("the Beach's stage", () => {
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

  it('stands only painted things on the sand, and inside the view', () => {
    for (const p of [...THINGS_TALL, ...THINGS_WIDE]) {
      expect(Object.keys(BOXES)).toContain(p.prop);
      expect(p.z, p.prop).toBeGreaterThan(shoreZ(p.x) - 0.05);
    }
  });

  it('rolls every wave in from the sea, breaks it at the shore and drains its foam', () => {
    const n = WAVES.n;
    for (let i = 0; i < n; i++) {
      let last = -1;
      const at = (p: number): ReturnType<typeof waveAt> =>
        waveAt((p - i / n) * WAVES.periodS, i, n);
      for (let p = 0.001; p < WAVES.roll; p += 0.01) {
        const w = at(p);
        expect(w.come).toBeGreaterThanOrEqual(last);
        expect(w.run).toBe(0);
        last = w.come;
      }
      expect(at(WAVES.roll + 0.001).come).toBe(1);
      expect(at(0.999).foam).toBeLessThan(0.05);
      expect(at(0.999).run).toBeLessThan(0.2);
    }
    // Never a moment with no wave under way, and the foam never leaves its band of sand.
    for (let t = 0; t < WAVES.periodS; t += 0.05) {
      expect([...Array(n).keys()].some((i) => waveAt(t, i, n).come < 1)).toBe(true);
      expect(foamEdge(t, n)).toBeGreaterThanOrEqual(0);
      expect(foamEdge(t, n)).toBeLessThanOrEqual(1);
    }
    for (const u of [-1, 0, 1]) {
      expect(waveZ(0, u)).toBe(WAVES.start);
      expect(waveZ(1, u)).toBeCloseTo(shoreZ(u));
      expect(waveZ(0.5, u)).toBeLessThan(shoreZ(u));
    }
  });

  it('has its row in every table, and its own switch', () => {
    expect(STAGE_SWITCH.beach).toBe('beachstage');
    expect(Object.values(STAGE_SWITCH).filter((v) => v === 'beachstage')).toHaveLength(1);
    expect(inStagePlaces('beach')).toBe(true);
    expect(PLACE_STAGES.beach?.id).toBe('beach');
    expect(LIGHT_ROWS.beach?.time).toBe('noon');
    expect(GROUNDED_PLACES).toContain('beach');
    expect(DEPTHFIRE_PLACES).toContain('beach');
  });
});

describe("the Beach's gang", () => {
  it('is ten, with one miniboss, each in its own motion class', () => {
    expect(members).toHaveLength(10);
    expect(members.filter((m) => m.role === 'miniboss')).toHaveLength(1);
    for (const m of members) {
      expect(m.id.startsWith('gang_be_')).toBe(true);
      expect(m.hp).toBeLessThanOrEqual(3);
      expect(targetDef(m.id).hp).toBe(m.hp);
      expect(CLASS_OF[m.id], m.id).toBe(m.motion);
      expect(placeOfMember(m.id)).toBe('beach');
      expect(existsSync(`public/sprites/visitors/${m.art.id}.webp`), m.art.id).toBe(true);
    }
    expect(gangFor('beach', '', false)).toBe(true);
    expect(gangFor('beach', '?gang=0', true)).toBe(false);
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
    expect([...worn].sort()).toEqual([...BEACH_RIG_IDS].sort());
    for (const id of BEACH_RIG_IDS) {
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
    const rigged = specsByPicture('beach');
    const loot = new Set(set?.loot ?? []);
    for (const [place, , art] of PIECE_ROWS)
      if (place === 'beach' && 'id' in art && art.id !== 'golden_starfish')
        expect(rigged.has(art.id) || loot.has(art.id), art.id).toBe(true);
    // The giant castle and the bouncy crowd are bodies of the gang; the starfish is a model of its own.
    expect(rigged.has(BIG_ONE_PICTURE.beach ?? '')).toBe(true);
    expect(rigged.has(BOUNCY_PICTURE.beach ?? '')).toBe(true);
    expect(bodyOf('visitor_golden_starfish')?.id).toBe('golden_starfish');
  });
});

describe("the Beach's villain", () => {
  it('has a skeleton of his own with every move', () => {
    expect(BOSS_RIG_B.baronfin).toBe('fin_rig');
    expect(BOSS_KINDS_B.fin_rig).toBeTruthy();
    const file = 'public/r3d/creatures/fin_rig.glb';
    expect(statSync(file).size).toBeLessThanOrEqual(136 * KB);
    const clips = clipsOf(file);
    for (const c of ['idle', 'attack', 'throw', 'hit', 'dizzy', 'defeat', 'gloat'])
      expect(clips, c).toContain(c);
  });
});
