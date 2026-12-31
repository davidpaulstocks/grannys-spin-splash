import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { BOSS_KINDS_B, BOSS_RIG_B } from '../../src/r3d/bossrig/bossB.data';
import { bodyOf } from '../../src/r3d/creatures/pictures';
import { RIG_IDS } from '../../src/r3d/rigged/rigged.data';
import { RIG_KINDS, RIG_OF_GANG } from '../../src/r3d/rigged/rigArt.data';
import { specsByPicture } from '../../src/r3d/rigged/rigSpec';
import {
  BOXES,
  KELP,
  NET,
  ROCKS,
  SCHOOLS,
  SHEET,
  THINGS_TALL,
  THINGS_WIDE,
} from '../../src/r3d/worlds/sea/sea.data';
import {
  bubbleAt,
  crossing,
  fishAt,
  kelpBend,
  netCorner,
  netShare,
} from '../../src/r3d/worlds/sea/seaRules';
import { beamAt, topAt } from '../../src/r3d/worlds/sea/seaWreck';
import { SEA_RIG_IDS } from '../../src/r3d/worlds/sea/sea.rigs.data';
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
const FLYERS = new Set(['se_clown', 'se_jelly', 'se_octo', 'se_sword', 'se_puffer', 'se_horse']);
const boxes = Object.entries(BOXES);
const set = setOf('sea');
const members = set?.members ?? [];

/** The clip names inside a glb. */
function clipsOf(file: string): string[] {
  const b = readFileSync(file);
  const json = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')) as {
    animations?: { name: string }[];
  };
  return (json.animations ?? []).map((a) => a.name);
}

describe("the stage Under the Sea", () => {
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

  it('has a painter for every box, and stands only painted things, off the middle of the shooting lane', () => {
    for (const p of [...THINGS_TALL, ...THINGS_WIDE]) expect(Object.keys(BOXES)).toContain(p.prop);
    for (const r of [...ROCKS.tall, ...ROCKS.wide]) {
      expect(Math.abs(r.x)).toBeGreaterThan(0.6);
      for (const g of r.grows) expect(Object.keys(BOXES)).toContain(g.prop);
    }
    for (const k of [...KELP.tall, ...KELP.wide]) expect(Math.abs(k.x)).toBeGreaterThan(0.45);
  });

  it('lets the net of light wander less than half a tile, and fade at both its ends', () => {
    for (const l of NET.layers)
      for (let t = 0; t < 40; t += 0.7)
        for (let i = -3; i < 4; i++)
          for (const v of netCorner(i, i * 2 + 1, t, l.wander, l.speed)) expect(Math.abs(v)).toBeLessThan(0.5);
    expect(netShare(NET.far, NET.far, NET.near)).toBe(0);
    expect(netShare(NET.near, NET.far, NET.near)).toBe(0);
    expect(netShare(-0.5, NET.far, NET.near)).toBeGreaterThan(0.9);
  });

  it('keeps every foot of kelp fast and never bends a stalk to the ground', () => {
    for (let t = 0; t < 30; t += 0.3) {
      expect(kelpBend(0, t, 1.9)).toBeCloseTo(0);
      expect(Math.abs(kelpBend(1, t, 3.8))).toBeLessThan(0.25);
    }
  });

  it('swims the schools the way they look, and sends bubbles only up', () => {
    for (const g of SCHOOLS)
      for (let t = 0; t < Math.abs(g.lapS); t += 0.9) {
        const [a, b] = [fishAt(2, g.n, t, g.lapS, g.at), fishAt(2, g.n, t + 0.02, g.lapS, g.at)];
        if (Math.abs(b.x - a.x) > 1e-5 && a.way === b.way) expect(Math.sign(b.x - a.x)).toBe(a.way);
        expect(Math.abs(a.x)).toBeLessThanOrEqual(1);
      }
    for (let t = 0; t < 12; t += 0.13) {
      const [a, b] = [bubbleAt(1, 6, t, 6.5), bubbleAt(1, 6, t + 0.01, 6.5)];
      expect(b.up > a.up || b.up < 0.01).toBe(true);
      expect(a.a).toBeGreaterThanOrEqual(0);
      expect(a.a).toBeLessThanOrEqual(1);
    }
    expect(crossing(20, 46, 20)).toBeGreaterThan(-1);
    expect(crossing(50, 46, 20)).toBeNull();
  });

  it('gives the wreck a full middle, a sharp bow and a high stern', () => {
    expect(beamAt(0)).toBeCloseTo(1);
    expect(beamAt(1)).toBeCloseTo(0);
    expect(beamAt(-1)).toBeGreaterThan(0.7);
    expect(topAt(-0.9)).toBeGreaterThan(topAt(0.9));
  });

  it('has its row in every table, and its own switch', () => {
    expect(STAGE_SWITCH.sea).toBe('seastage');
    expect(Object.values(STAGE_SWITCH).filter((v) => v === 'seastage')).toHaveLength(1);
    expect(inStagePlaces('sea')).toBe(true);
    expect(PLACE_STAGES.sea?.id).toBe('sea');
    expect(LIGHT_ROWS.sea?.time).toBe('noon');
    expect(GROUNDED_PLACES).toContain('sea');
    expect(DEPTHFIRE_PLACES).toContain('sea');
  });
});

describe("the gang Under the Sea", () => {
  it('is ten, with one miniboss, each in its own motion class', () => {
    expect(members).toHaveLength(10);
    expect(members.filter((m) => m.role === 'miniboss')).toHaveLength(1);
    for (const m of members) {
      expect(m.id.startsWith('gang_se_')).toBe(true);
      expect(m.hp).toBeLessThanOrEqual(3);
      expect(targetDef(m.id).hp).toBe(m.hp);
      expect(CLASS_OF[m.id], m.id).toBe(m.motion);
      expect(placeOfMember(m.id)).toBe('sea');
      expect(existsSync(`public/sprites/visitors/${m.art.id}.webp`), m.art.id).toBe(true);
    }
    expect(gangFor('sea', '', false)).toBe(true);
    expect(gangFor('sea', '?gang=0', true)).toBe(false);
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
    expect([...worn].sort()).toEqual([...SEA_RIG_IDS].sort());
    for (const id of SEA_RIG_IDS) {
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
    const rigged = specsByPicture('sea');
    const loot = new Set(set?.loot ?? []);
    for (const [place, , art] of PIECE_ROWS)
      if (place === 'sea' && 'id' in art && art.id !== 'golden_seahorse')
        expect(rigged.has(art.id) || loot.has(art.id), art.id).toBe(true);
    // The giant clam and the bouncy crowd are bodies of the gang; the seahorse is a model of its own.
    expect(rigged.has(BIG_ONE_PICTURE.sea ?? '')).toBe(true);
    expect(rigged.has(BOUNCY_PICTURE.sea ?? '')).toBe(true);
    expect(bodyOf('visitor_golden_seahorse')?.id).toBe('golden_seahorse');
  });
});

describe("the villain Under the Sea", () => {
  it('has a skeleton of his own with every move', () => {
    expect(BOSS_RIG_B.gloom).toBe('gloom_rig');
    expect(BOSS_KINDS_B.gloom_rig).toBeTruthy();
    const file = 'public/r3d/creatures/gloom_rig.glb';
    expect(statSync(file).size).toBeLessThanOrEqual(136 * KB);
    const clips = clipsOf(file);
    for (const c of ['idle', 'attack', 'throw', 'hit', 'dizzy', 'defeat', 'gloat'])
      expect(clips, c).toContain(c);
  });
});
