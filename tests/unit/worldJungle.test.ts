import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { BOSS_KINDS_B, BOSS_RIG_B } from '../../src/r3d/bossrig/bossB.data';
import { bodyOf } from '../../src/r3d/creatures/pictures';
import { RIG_IDS } from '../../src/r3d/rigged/rigged.data';
import { RIG_KINDS, RIG_OF_GANG } from '../../src/r3d/rigged/rigArt.data';
import { specsByPicture } from '../../src/r3d/rigged/rigSpec';
import { BACK, BOXES, CLIFF, HUNG, LIFE, SHEET, TEMPLE, THINGS, WOODS } from '../../src/r3d/worlds/jungle/jungle.data';
import { fallOf, templeAt } from '../../src/r3d/worlds/jungle/jungleGeometry';
import { butterflyAt, eyesOpen, fireflyAt, fireflyGlow } from '../../src/r3d/worlds/jungle/jungleLifeRules';
import { stageFor } from '../../src/r3d/diorama/dioramaRules';
import { JUNGLE_RIG_IDS } from '../../src/r3d/worlds/jungle/jungle.rigs.data';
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
const set = setOf('jungle');
const members = set?.members ?? [];

/** The clip names inside a glb. */
function clipsOf(file: string): string[] {
  const b = readFileSync(file);
  const json = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')) as {
    animations?: { name: string }[];
  };
  return (json.animations ?? []).map((a) => a.name);
}

describe("the Jungle's stage", () => {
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
      ...[...THINGS.tall, ...THINGS.wide, ...BACK.tall, ...BACK.wide, ...HUNG.tall, ...HUNG.wide, ...WOODS].map((p) => p.prop),
      ...['course', 'ledge', 'stair', 'shrine', 'flag', 'cliff', 'pool'],
    ]);
    expect([...used].sort()).toEqual(boxes.map(([id]) => id).sort());
  });

  it('steps the temple up and back, and drops the water inside the cliff', () => {
    TEMPLE.tiers.forEach((t, i) => {
      const next = TEMPLE.tiers[i + 1];
      if (!next) return;
      expect(next.half).toBeLessThan(t.half);
      expect(next.back).toBeGreaterThan(t.back);
      expect(next.top).toBeGreaterThan(t.top);
    });
    for (const [w, h] of [
      [390, 844],
      [1280, 720],
    ] as const) {
      const s = stageFor(w, h, 900, -h * 0.1);
      const at = templeAt(s);
      expect(at(0, 1, 0)[1]).toBeGreaterThan(at(0, 0, 0)[1]);
      expect(at(0, 0, 0.2)[2]).toBeGreaterThan(at(0, 0, 0)[2]);
      const f = fallOf(s);
      expect(f.y - f.h / 2).toBeCloseTo(s.floorY);
      expect(f.w / f.h).toBeLessThan(CLIFF.half * 2);
    }
  });

  it('keeps its small friends out of the middle, over the floor, and lets the eyes shut', () => {
    for (let t = 0; t < 60; t += 0.37)
      for (let i = 0; i < LIFE.flies.full; i++) {
        const p = fireflyAt(i, t);
        expect(Math.abs(p.nx)).toBeGreaterThan(0.5);
        expect(p.up).toBeGreaterThan(-0.01);
        expect(p.z).toBeLessThan(0);
        expect(fireflyGlow(i, t)).toBeGreaterThan(0);
        expect(fireflyGlow(i, t)).toBeLessThanOrEqual(1);
        expect(butterflyAt(i, t, 0).up).toBeGreaterThan(0);
        expect(butterflyAt(i, t, 1).up).toBeGreaterThan(butterflyAt(i, t, 0).up);
      }
    expect(eyesOpen(-1, 2)).toBe(0);
    expect(eyesOpen(3, 2)).toBe(0);
    expect(eyesOpen(0.5, 2)).toBe(1);
  });

  it('has its row in every table, and its own switch', () => {
    expect(STAGE_SWITCH.jungle).toBe('junglestage');
    expect(Object.values(STAGE_SWITCH).filter((v) => v === 'junglestage')).toHaveLength(1);
    expect(inStagePlaces('jungle')).toBe(true);
    expect(PLACE_STAGES.jungle?.id).toBe('jungle');
    expect(LIGHT_ROWS.jungle?.time).toBe('morning');
    expect(GROUNDED_PLACES).toContain('jungle');
    expect(DEPTHFIRE_PLACES).toContain('jungle');
  });
});

describe("the Jungle's gang", () => {
  it('is ten, with one miniboss, each in its own motion class', () => {
    expect(members).toHaveLength(10);
    expect(members.filter((m) => m.role === 'miniboss')).toHaveLength(1);
    for (const m of members) {
      expect(m.id.startsWith('gang_ju_')).toBe(true);
      expect(m.hp).toBeLessThanOrEqual(3);
      expect(targetDef(m.id).hp).toBe(m.hp);
      expect(CLASS_OF[m.id], m.id).toBe(m.motion);
      expect(placeOfMember(m.id)).toBe('jungle');
      expect(existsSync(`public/sprites/visitors/${m.art.id}.webp`), m.art.id).toBe(true);
    }
    expect(gangFor('jungle', '', false)).toBe(true);
    expect(gangFor('jungle', '?gang=0', true)).toBe(false);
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
    expect([...worn].sort()).toEqual([...JUNGLE_RIG_IDS].sort());
    for (const id of JUNGLE_RIG_IDS) {
      expect(RIG_IDS).toContain(id);
      expect(RIG_KINDS[id], id).toBeTruthy();
      const file = `public/r3d/creatures/${id}.glb`;
      expect(statSync(file).size, id).toBeLessThanOrEqual(64 * KB);
      const clips = clipsOf(file);
      for (const c of ['idle', 'hit', 'dizzy', 'defeat', 'attack']) expect(clips, id).toContain(c);
      for (const c of id === 'ju_macaw' ? ['fly'] : ['walk', 'run']) expect(clips, id).toContain(c);
    }
  });

  it('puts a modelled body in every set piece and in the big surprise', () => {
    const rigged = specsByPicture('jungle');
    const loot = new Set(set?.loot ?? []);
    for (const [place, , art] of PIECE_ROWS)
      if (place === 'jungle' && 'id' in art && art.id !== 'golden_idol')
        expect(rigged.has(art.id) || loot.has(art.id), art.id).toBe(true);
    // The vine curtain and the bouncy bananas are bodies of the gang; the golden idol is a model of its own.
    expect(rigged.has(BIG_ONE_PICTURE.jungle ?? '')).toBe(true);
    expect(rigged.has(BOUNCY_PICTURE.jungle ?? '')).toBe(true);
    expect(bodyOf('visitor_golden_idol')?.id).toBe('golden_idol');
  });
});

describe("the Jungle's villain", () => {
  it('has a skeleton of his own with every move', () => {
    expect(BOSS_RIG_B.grumbo).toBe('grumbo_rig');
    expect(BOSS_KINDS_B.grumbo_rig).toBeTruthy();
    const file = 'public/r3d/creatures/grumbo_rig.glb';
    expect(statSync(file).size).toBeLessThanOrEqual(136 * KB);
    const clips = clipsOf(file);
    for (const c of ['idle', 'attack', 'throw', 'hit', 'dizzy', 'defeat', 'gloat']) expect(clips, c).toContain(c);
  });
});
