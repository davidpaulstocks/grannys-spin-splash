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
  SEA,
} from '../../src/r3d/worlds/ship/ship.data';
import { LATER_VILLAINS } from '../../src/scenes/carnival/bosses/villains.later.data';
import { DECK_ROLL_PERIOD_MS } from '../../src/entities/world/deckRoll';
import { stageFor } from '../../src/r3d/diorama/dioramaRules';
import { deckHalf, xAt } from '../../src/r3d/worlds/ship/shipKit';
import { leapAt, ROLL, ROLL_S, rollAt, swellAt } from '../../src/r3d/worlds/ship/rollRules';
import { SHIP_RIG_IDS } from '../../src/r3d/worlds/ship/ship.rigs.data';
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
const FLYERS = new Set(['sh_sail', 'sh_flag', 'sh_net']);
const boxes = Object.entries(BOXES);
const set = setOf('ship');
const members = set?.members ?? [];

/** The clip names inside a glb. */
function clipsOf(file: string): string[] {
  const b = readFileSync(file);
  const json = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')) as {
    animations?: { name: string }[];
  };
  return (json.animations ?? []).map((a) => a.name);
}

describe("the Pirate Ship's stage", () => {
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

  it('stands only painted things on the deck, and inside the view', () => {
    for (const p of [...THINGS_TALL, ...THINGS_WIDE]) {
      expect(Object.keys(BOXES)).toContain(p.prop);
      expect(Math.abs(p.x), p.prop).toBeLessThan(1);
    }
  });

  it('rolls the sea and never the deck: gently, and back to where it was', () => {
    for (let t = 0; t < ROLL_S * 2; t += 0.1) {
      const r = rollAt(t);
      expect(Math.abs(r.lean)).toBeLessThanOrEqual(ROLL.lean);
      expect(Math.abs(r.lift)).toBeLessThanOrEqual(ROLL.lift);
      expect(Math.abs(r.swing)).toBeLessThanOrEqual(ROLL.swing * 1.17);
      expect(rollAt(t + ROLL_S).lean).toBeCloseTo(r.lean);
    }
    // The old deck's period, a quarter of a roll between its lean and its lift.
    expect(ROLL_S).toBe(DECK_ROLL_PERIOD_MS / 1000);
    expect(rollAt(ROLL_S / 4).lean).toBeCloseTo(ROLL.lean);
    expect(rollAt(ROLL_S / 4).lift).toBeCloseTo(0);
  });

  it('leaps a dolphin out of the water and back into it, and brings every swell in', () => {
    expect(leapAt(0).up).toBe(0);
    expect(leapAt(1).up).toBe(0);
    expect(leapAt(0.5).up).toBe(1);
    expect(leapAt(0).turn).toBeGreaterThan(0);
    expect(leapAt(1).turn).toBeLessThan(0);
    for (let t = 0; t < 30; t += 0.7)
      for (let i = 0; i < SEA.waves.n; i++) {
        const k = swellAt(t, i, SEA.waves.n, SEA.waves.periodS);
        expect(k).toBeGreaterThanOrEqual(0);
        expect(k).toBeLessThan(1);
      }
  });

  it('rails the deck from beside the eye to the bow, narrower all the way', () => {
    for (const s of [stageFor(720, 1558, 2140, -200), stageFor(1280, 720, 989, -90)]) {
      let last = Infinity;
      for (let z = -0.8; z >= -2; z -= 0.05) {
        const half = deckHalf(s, z);
        expect(half).toBeLessThanOrEqual(last + 0.001 + s.width * 0.2);
        if (z < -1.5) expect(half).toBeLessThan(last);
        last = half;
      }
      expect(deckHalf(s, -2)).toBeCloseTo(0);
      // What stands about is on the deck, not over the side.
      for (const p of s.tall ? THINGS_TALL : THINGS_WIDE)
        expect(Math.abs(xAt(s, p.x, p.z)), p.prop).toBeLessThan(deckHalf(s, p.z));
    }
  });

  it('has its row in every table, and its own switch', () => {
    expect(STAGE_SWITCH.ship).toBe('shipstage');
    expect(Object.values(STAGE_SWITCH).filter((v) => v === 'shipstage')).toHaveLength(1);
    expect(inStagePlaces('ship')).toBe(true);
    expect(PLACE_STAGES.ship?.id).toBe('ship');
    expect(LIGHT_ROWS.ship?.time).toBe('golden');
    expect(GROUNDED_PLACES).toContain('ship');
    expect(DEPTHFIRE_PLACES).toContain('ship');
  });
});

describe("the Pirate Ship's gang", () => {
  it('is ten, with one miniboss, each in its own motion class', () => {
    expect(members).toHaveLength(10);
    expect(members.filter((m) => m.role === 'miniboss')).toHaveLength(1);
    for (const m of members) {
      expect(m.id.startsWith('gang_sh_')).toBe(true);
      expect(m.hp).toBeLessThanOrEqual(3);
      expect(targetDef(m.id).hp).toBe(m.hp);
      expect(CLASS_OF[m.id], m.id).toBe(m.motion);
      expect(placeOfMember(m.id)).toBe('ship');
      expect(existsSync(`public/sprites/visitors/${m.art.id}.webp`), m.art.id).toBe(true);
    }
    expect(gangFor('ship', '', false)).toBe(true);
    expect(gangFor('ship', '?gang=0', true)).toBe(false);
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
    expect([...worn].sort()).toEqual([...SHIP_RIG_IDS].sort());
    for (const id of SHIP_RIG_IDS) {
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
    const rigged = specsByPicture('ship');
    const loot = new Set(set?.loot ?? []);
    for (const [place, , art] of PIECE_ROWS)
      if (place === 'ship' && 'id' in art && art.id !== 'golden_compass')
        expect(rigged.has(art.id) || loot.has(art.id), art.id).toBe(true);
    // The great sail and the bouncy crowd are bodies of the gang; the compass is a model of its own.
    expect(rigged.has(BIG_ONE_PICTURE.ship ?? '')).toBe(true);
    expect(rigged.has(BOUNCY_PICTURE.ship ?? '')).toBe(true);
    expect(bodyOf('visitor_golden_compass')?.id).toBe('golden_compass');
  });
});

describe("the Pirate Ship's villain", () => {
  it('has a skeleton of his own with every move', () => {
    expect(BOSS_RIG_B.cutlass).toBe('cutlass_rig');
    expect(BOSS_KINDS_B.cutlass_rig).toBeTruthy();
    const file = 'public/r3d/creatures/cutlass_rig.glb';
    expect(statSync(file).size).toBeLessThanOrEqual(136 * KB);
    const clips = clipsOf(file);
    for (const c of ['idle', 'attack', 'throw', 'hit', 'dizzy', 'defeat', 'gloat'])
      expect(clips, c).toContain(c);
  });

  it('is aimed at on his hat, clear of his face', () => {
    const weak = LATER_VILLAINS.find((v) => v.placeId === 'ship')?.weak;
    expect(weak?.y).toBeLessThanOrEqual(-0.36);
  });
});
