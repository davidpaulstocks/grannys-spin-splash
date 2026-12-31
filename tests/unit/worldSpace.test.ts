import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { BOSS_KINDS_B, BOSS_RIG_B } from '../../src/r3d/bossrig/bossB.data';
import { bodyOf } from '../../src/r3d/creatures/pictures';
import { RIG_IDS } from '../../src/r3d/rigged/rigged.data';
import { RIG_KINDS, RIG_OF_GANG } from '../../src/r3d/rigged/rigArt.data';
import { specsByPicture } from '../../src/r3d/rigged/rigSpec';
import {
  BOXES,
  GROUND,
  SHEET,
  STARS,
  STRIP,
  THINGS_TALL,
  THINGS_WIDE,
  type Placed,
} from '../../src/r3d/worlds/space/space.data';
import { crossing, lampAt, shootingAt, starAt } from '../../src/r3d/worlds/space/spaceRules';
import { SPACE_RIG_IDS } from '../../src/r3d/worlds/space/space.rigs.data';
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
/** The gang that never touches the ground. */
const FLYERS = new Set(['sp_ufo', 'sp_comet', 'sp_sat', 'sp_planet']);
const boxes = Object.entries(BOXES);
const set = setOf('space');
const members = set?.members ?? [];

/** The clip names inside a glb. */
function clipsOf(file: string): string[] {
  const b = readFileSync(file);
  const json = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')) as {
    animations?: { name: string }[];
  };
  return (json.animations ?? []).map((a) => a.name);
}

describe("the Space Station's stage", () => {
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

  it('stands only painted things between the hills and the eye, and off the landing strip', () => {
    const all: [Placed, number][] = [
      ...THINGS_TALL.map((p): [Placed, number] => [p, STRIP.half.tall]),
      ...THINGS_WIDE.map((p): [Placed, number] => [p, STRIP.half.wide]),
    ];
    for (const [p, half] of all) {
      expect(Object.keys(BOXES)).toContain(p.prop);
      expect(p.z, p.prop).toBeGreaterThan(GROUND.far);
      expect(p.z, p.prop).toBeLessThan(0.1);
      // The strip narrows with distance as a road does.
      expect(Math.abs(p.x), p.prop).toBeGreaterThan(half / (1 - p.z));
    }
  });

  it('twinkles its stars out of step, and never puts one out', () => {
    for (let i = 0; i < STARS.n; i++)
      for (const t of [0, 3.3, 71]) {
        const s = starAt(i, t);
        expect(Math.abs(s.x)).toBeLessThanOrEqual(1);
        expect(s.up).toBeGreaterThanOrEqual(0);
        expect(s.up).toBeLessThanOrEqual(1);
        expect(s.a).toBeGreaterThan(0.3);
        expect(s.a).toBeLessThanOrEqual(1);
      }
    expect(starAt(0, 3).a).not.toBeCloseTo(starAt(1, 3).a, 3);
  });

  it('sends one shooting star at a time, there and gone, with dark between', () => {
    const { everyS, forS } = STARS.shoot;
    expect(shootingAt(0)?.a).toBeCloseTo(0);
    expect(shootingAt(forS / 2)?.a).toBeCloseTo(1);
    expect(shootingAt(forS + 0.01)).toBeNull();
    expect(shootingAt(everyS * 7 + forS / 2)?.k).toBeCloseTo(0.5);
  });

  it('runs a light up the strip and leaves no lamp dark', () => {
    const n = STRIP.plates / 2;
    for (let t = 0; t < STRIP.lamp.runS; t += 0.1)
      for (let i = 0; i < n; i++) {
        expect(lampAt(i, n, t)).toBeGreaterThanOrEqual(0.35);
        expect(lampAt(i, n, t)).toBeLessThanOrEqual(1);
      }
    // The next lamp up is brightest a step later.
    expect(lampAt(1, n, STRIP.lamp.runS / n)).toBeCloseTo(lampAt(0, n, 0));
  });

  it('takes the rover and the station across and lets them rest', () => {
    expect(crossing(0, 20, 5)).toBe(-1);
    expect(crossing(10, 20, 5)).toBe(0);
    expect(crossing(22, 20, 5)).toBeNull();
    expect(crossing(25, 20, 5)).toBe(-1);
  });

  it('has its row in every table, and its own switch', () => {
    expect(STAGE_SWITCH.space).toBe('spacestage');
    expect(Object.values(STAGE_SWITCH).filter((v) => v === 'spacestage')).toHaveLength(1);
    expect(inStagePlaces('space')).toBe(true);
    expect(PLACE_STAGES.space?.id).toBe('space');
    expect(LIGHT_ROWS.space?.time).toBe('night');
    expect(GROUNDED_PLACES).toContain('space');
    expect(DEPTHFIRE_PLACES).toContain('space');
  });
});

describe("the Space Station's gang", () => {
  it('is ten, with one miniboss, each in its own motion class', () => {
    expect(members).toHaveLength(10);
    expect(members.filter((m) => m.role === 'miniboss')).toHaveLength(1);
    for (const m of members) {
      expect(m.id.startsWith('gang_sp_')).toBe(true);
      expect(m.hp).toBeLessThanOrEqual(3);
      expect(targetDef(m.id).hp).toBe(m.hp);
      expect(CLASS_OF[m.id], m.id).toBe(m.motion);
      expect(placeOfMember(m.id)).toBe('space');
      expect(existsSync(`public/sprites/visitors/${m.art.id}.webp`), m.art.id).toBe(true);
    }
    expect(gangFor('space', '', false)).toBe(true);
    expect(gangFor('space', '?gang=0', true)).toBe(false);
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
    expect([...worn].sort()).toEqual([...SPACE_RIG_IDS].sort());
    for (const id of SPACE_RIG_IDS) {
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
    const rigged = specsByPicture('space');
    const loot = new Set(set?.loot ?? []);
    for (const [place, , art] of PIECE_ROWS)
      if (place === 'space' && 'id' in art && art.id !== 'golden_planet')
        expect(rigged.has(art.id) || loot.has(art.id), art.id).toBe(true);
    // The planet and the star are still models of their own, and the bouncy crowd is the crown jewels.
    for (const id of [
      'golden_planet',
      BIG_ONE_PICTURE.space ?? '',
      BOUNCY_PICTURE.space ?? '',
      ...loot,
    ])
      expect(bodyOf(`visitor_${id}`), id).toBeTruthy();
    expect(bodyOf('visitor_golden_planet')?.id).toBe('golden_planet');
  });
});

describe("the Space Station's villain", () => {
  it('has a skeleton of his own with every move', () => {
    expect(BOSS_RIG_B.zorp).toBe('zorp_rig');
    expect(BOSS_KINDS_B.zorp_rig).toBeTruthy();
    const file = 'public/r3d/creatures/zorp_rig.glb';
    expect(statSync(file).size).toBeLessThanOrEqual(136 * KB);
    const clips = clipsOf(file);
    for (const c of ['idle', 'attack', 'throw', 'hit', 'dizzy', 'defeat', 'gloat'])
      expect(clips, c).toContain(c);
  });
});
