import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { BOSS_KINDS_B, BOSS_RIG_B } from '../../src/r3d/bossrig/bossB.data';
import { bodyOf } from '../../src/r3d/creatures/pictures';
import { RIG_IDS } from '../../src/r3d/rigged/rigged.data';
import { RIG_KINDS, RIG_OF_GANG } from '../../src/r3d/rigged/rigArt.data';
import { specsByPicture } from '../../src/r3d/rigged/rigSpec';
import {
  BOAT,
  BOXES,
  FITTINGS,
  FOAM,
  LYING,
  SHEET,
  WAVES,
} from '../../src/r3d/worlds/speedboat/speedboat.data';
import {
  bowPuff,
  hullShare,
  plumeAt,
  postZ,
  streakZ,
  washZ,
  waveRow,
  waveShow,
} from '../../src/r3d/worlds/speedboat/boatRules';
import { SPEEDBOAT_RIG_IDS } from '../../src/r3d/worlds/speedboat/speedboat.rigs.data';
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
/** The gang that never touches the deck. */
const FLYERS = new Set(['sb_fish', 'sb_dolph']);
const boxes = Object.entries(BOXES);
const set = setOf('speedboat');
const members = set?.members ?? [];

/** The clip names inside a glb. */
function clipsOf(file: string): string[] {
  const b = readFileSync(file);
  const json = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')) as {
    animations?: { name: string }[];
  };
  return (json.animations ?? []).map((a) => a.name);
}

describe("the Speedboat's stage", () => {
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

  it('stands only painted things on her, inside her sides and farthest first', () => {
    for (const p of [...FITTINGS, ...LYING]) {
      expect(Object.keys(BOXES)).toContain(p.prop);
      expect(Math.abs(p.on)).toBeLessThan(1);
      expect(p.z).toBeGreaterThan(BOAT.bow);
      expect(p.z).toBeLessThan(BOAT.near);
    }
    const depths = FITTINGS.map((p) => p.z);
    expect(depths).toEqual([...depths].sort((a, b) => a - b));
  });

  it('gives her straight sides and a bow that closes', () => {
    expect(hullShare(0)).toBe(1);
    expect(hullShare(BOAT.straight)).toBe(1);
    expect(hullShare(BOAT.bow)).toBe(0);
    let last = 0;
    for (let z = BOAT.bow; z < BOAT.straight; z += 0.02) {
      expect(hullShare(z)).toBeGreaterThanOrEqual(last);
      last = hullShare(z);
    }
  });

  it('brings the waves at her for ever, evenly, unseen where they come and go', () => {
    for (const n of [WAVES.n, WAVES.low])
      for (let t = 0; t < 20; t += 0.37) {
        const rows = [...Array(n).keys()].map((i) => waveRow(t, i, n)).sort((a, b) => a - b);
        for (const z of rows) {
          expect(z).toBeGreaterThanOrEqual(WAVES.start);
          expect(z).toBeLessThanOrEqual(WAVES.end);
        }
        for (let i = 1; i < n; i++)
          expect((rows[i] ?? 0) - (rows[i - 1] ?? 0)).toBeCloseTo((WAVES.end - WAVES.start) / n);
      }
    expect(waveRow(0.1, 0, 9)).toBeGreaterThan(waveRow(0, 0, 9));
    expect(waveShow(WAVES.start)).toBe(0);
    expect(waveShow(WAVES.end)).toBe(0);
    expect(waveShow(-1)).toBe(1);
  });

  it('runs her white water aft without a gap, and her foam and posts with it', () => {
    for (let t = 0; t < 9; t += 0.21) {
      for (let i = 0; i < FOAM.wash.parts; i++)
        expect(washZ(t, i).near).toBeCloseTo(washZ(t, i + 1).far);
      expect(washZ(t, 0).far).toBeLessThanOrEqual(BOAT.bow + 0.25);
      expect(washZ(t, FOAM.wash.parts).near).toBeGreaterThanOrEqual(BOAT.near);
      expect(streakZ(t, 0.4)).toBeLessThanOrEqual(WAVES.end);
      expect(postZ(t, 1)).toBeLessThanOrEqual(0.6);
    }
  });

  it('throws spray up and lets it fall, a side at a time', () => {
    expect(bowPuff(0).a).toBe(0);
    expect(bowPuff(1).a).toBe(0);
    expect(bowPuff(0.5).up).toBeGreaterThan(bowPuff(0.1).up);
    const sides = [0, 1, 2, 3].map((n) => plumeAt((n + 0.1) * FOAM.plume.everyS)?.side);
    expect(sides).toEqual([-1, 1, -1, 1]);
    expect(plumeAt(FOAM.plume.forS + 0.1)).toBeNull();
  });

  it('has its row in every table, and its own switch', () => {
    expect(STAGE_SWITCH.speedboat).toBe('speedboatstage');
    expect(Object.values(STAGE_SWITCH).filter((v) => v === 'speedboatstage')).toHaveLength(1);
    expect(inStagePlaces('speedboat')).toBe(true);
    expect(PLACE_STAGES.speedboat?.id).toBe('speedboat');
    expect(LIGHT_ROWS.speedboat?.time).toBe('golden');
    expect(GROUNDED_PLACES).toContain('speedboat');
    expect(DEPTHFIRE_PLACES).toContain('speedboat');
  });
});

describe("the Speedboat's gang", () => {
  it('is ten, with one miniboss, each in its own motion class', () => {
    expect(members).toHaveLength(10);
    expect(members.filter((m) => m.role === 'miniboss')).toHaveLength(1);
    for (const m of members) {
      expect(m.id.startsWith('gang_sb_')).toBe(true);
      expect(m.hp).toBeLessThanOrEqual(3);
      expect(targetDef(m.id).hp).toBe(m.hp);
      expect(CLASS_OF[m.id], m.id).toBe(m.motion);
      expect(placeOfMember(m.id)).toBe('speedboat');
      expect(existsSync(`public/sprites/visitors/${m.art.id}.webp`), m.art.id).toBe(true);
    }
    expect(gangFor('speedboat', '', false)).toBe(true);
    expect(gangFor('speedboat', '?gang=0', true)).toBe(false);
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
    expect([...worn].sort()).toEqual([...SPEEDBOAT_RIG_IDS].sort());
    for (const id of SPEEDBOAT_RIG_IDS) {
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
    const rigged = specsByPicture('speedboat');
    const loot = new Set(set?.loot ?? []);
    for (const [place, , art] of PIECE_ROWS)
      if (place === 'speedboat' && 'id' in art && art.id !== 'golden_anchor')
        expect(rigged.has(art.id) || loot.has(art.id), art.id).toBe(true);
    // The big wave, the dolphins and the bouncy crowd are bodies of the gang; the anchor is a model of its own.
    expect(rigged.has(BIG_ONE_PICTURE.speedboat ?? '')).toBe(true);
    expect(rigged.has(BOUNCY_PICTURE.speedboat ?? '')).toBe(true);
    expect(bodyOf('visitor_golden_anchor')?.id).toBe('golden_anchor');
  });
});

describe("the Speedboat's villain", () => {
  it('has a skeleton of his own with every move', () => {
    expect(BOSS_RIG_B.madmine).toBe('mine_rig');
    expect(BOSS_KINDS_B.mine_rig).toBeTruthy();
    const file = 'public/r3d/creatures/mine_rig.glb';
    expect(statSync(file).size).toBeLessThanOrEqual(136 * KB);
    const clips = clipsOf(file);
    for (const c of ['idle', 'attack', 'throw', 'hit', 'dizzy', 'defeat', 'gloat'])
      expect(clips, c).toContain(c);
  });
});
