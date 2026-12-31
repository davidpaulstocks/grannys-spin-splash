/** The Disco as a 3D world (docs/WORLD_DISCO_2026-12-30.md): its stage's data, its gang and their skeletons, its big ones and its boss. */
import { existsSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { BOSS_KINDS_B, BOSS_RIG_B } from '../../src/r3d/bossrig/bossB.data';
import { HOPPERS, RIG_KINDS, RIG_OF_GANG } from '../../src/r3d/rigged/rigArt.data';
import { RIG_IDS, RIG_PATH } from '../../src/r3d/rigged/rigged.data';
import { DISCO_RIGS } from '../../src/r3d/rigged/rigs.disco.data';
import { specsByPicture } from '../../src/r3d/rigged/rigSpec';
import {
  DISCO_AIR,
  DISCO_BOXES,
  DISCO_FLAT,
  DISCO_HANGERS,
  DISCO_LIFE,
  DISCO_SIZE,
  DISCO_STACKS,
  DISCO_TALL,
  DISCO_WIDE,
} from '../../src/r3d/worlds/disco/disco.data';
import { beatNow, litTiles } from '../../src/r3d/worlds/disco/discoRules';
import { PLACE_STAGES } from '../../src/r3d/worlds/placeStages';
import { inStagePlaces, STAGE_SWITCH } from '../../src/r3d/worlds/stagePlaces.data';
import { ammoFor } from '../../src/scenes/carnival/ammo/bossAmmo.data';
import { DEPTHFIRE_PLACES } from '../../src/scenes/carnival/depthfire/depthfire.data';
import { gangFiller } from '../../src/scenes/carnival/gang/gangFiller';
import { lessonDef, mayShoot, throwsSingers } from '../../src/scenes/carnival/gang/gangRules';
import { CLASS_OF, GROUNDED_PLACES } from '../../src/scenes/carnival/grounded/grounded.data';
import { rosterFor } from '../../src/scenes/carnival/surprise/bigRoster.data';
import { TARGET_DEFS, targetDef } from '../../src/scenes/carnival/targets.data';
import { WAVE_THEMES } from '../../src/scenes/carnival/waves/waveThemes.data';
import { setOf } from '../../src/scenes/carnival/worlds/gangSets';

const boxes = Object.entries(DISCO_BOXES);
const set = setOf('disco');

describe("the Disco's stage", () => {
  it('has its row and its own switch', async () => {
    await PLACE_STAGES.disco?.code();
    expect(inStagePlaces('disco')).toBe(true);
    expect(STAGE_SWITCH.disco).toBe('discostage');
    expect(Object.values(STAGE_SWITCH).filter((p) => p === 'discostage')).toHaveLength(1);
    expect(PLACE_STAGES.disco?.life).toBeTypeOf('function');
    expect(DISCO_AIR.DAPPLE).toBeNull();
    expect(DEPTHFIRE_PLACES).toContain('disco');
  });

  it('paints every prop inside the picture, none over another', () => {
    for (const [id, [x, y, w, h]] of boxes) {
      expect(x + w, id).toBeLessThanOrEqual(DISCO_SIZE.w);
      expect(y + h, id).toBeLessThanOrEqual(DISCO_SIZE.h);
      for (const [b, [bx, by, bw, bh]] of boxes) {
        if (id >= b) continue;
        expect(x + w <= bx || bx + bw <= x || y + h <= by || by + bh <= y, `${id} / ${b}`).toBe(true);
      }
    }
  });

  it('stands only painted props, the same ones both ways up', () => {
    for (const list of [DISCO_TALL, DISCO_WIDE])
      for (const p of list) expect(Object.hasOwn(DISCO_BOXES, p.prop), p.prop).toBe(true);
    const names = (l: typeof DISCO_TALL): string[] => [...new Set(l.map((p) => p.prop))].sort();
    expect(names(DISCO_TALL)).toEqual(names(DISCO_WIDE));
    for (const id of [...DISCO_FLAT, ...DISCO_HANGERS, ...DISCO_STACKS.parts])
      expect(Object.hasOwn(DISCO_BOXES, id), id).toBe(true);
  });

  it('lights different tiles on each beat, none twice at once', () => {
    for (let beat = 0; beat < 12; beat++) {
      const key = (b: number): string[] => litTiles(b, DISCO_LIFE.tiles.n).map((q) => `${q.col},${q.row}`);
      const now = key(beat);
      expect(now.length).toBeGreaterThan(8);
      expect(new Set(now).size).toBe(now.length);
      for (const k of key(beat + 1)) expect(now).not.toContain(k);
    }
  });

  it("keeps the band's beat, or its own when there is no band", () => {
    expect(beatNow(0.4, 99, 118).phase).toBe(0.4);
    expect(beatNow(null, 60 / 118 / 2, 118).phase).toBeCloseTo(0.5);
  });
});

describe("the Disco's gang", () => {
  it('is ten, one of them the miniboss, each on its own skeleton with its own picture', () => {
    expect(set?.members).toHaveLength(10);
    expect(set?.members.filter((m) => m.role === 'miniboss').map((m) => m.id)).toEqual(['gang_d_gorilla']);
    const rigs = (set?.members ?? []).map((m) => RIG_OF_GANG[m.id]?.rig);
    expect([...rigs].sort()).toEqual([...DISCO_RIGS].sort());
    const others = Object.entries(RIG_OF_GANG).filter(([id]) => !id.startsWith('gang_d_'));
    for (const [, s] of others) expect(rigs).not.toContain(s.rig);
    for (const m of set?.members ?? []) {
      expect(CLASS_OF[m.id], m.id).toBe(m.motion);
      expect(targetDef(m.id).hp).toBe(m.hp);
      for (const f of [m.art.id, `${m.art.id}_flung`])
        expect(existsSync(`public/sprites/visitors/${f}.webp`), f).toBe(true);
    }
    expect(GROUNDED_PLACES).toContain('disco');
  });

  it('downloads small rigs only', () => {
    for (const rig of DISCO_RIGS) {
      expect(RIG_IDS).toContain(rig);
      expect(RIG_KINDS[rig]).toBeTruthy();
      expect(statSync(`public/${RIG_PATH(rig)}`).size, rig).toBeLessThanOrEqual(64 * 1024);
    }
    expect(HOPPERS).toContain('d_lava');
  });

  it('throws only its gang and faceless gold', () => {
    const ok = new Set([...(set?.members.map((m) => m.id) ?? []), ...(set?.loot ?? [])]);
    for (const t of WAVE_THEMES) {
      const row = set?.themes[t.id];
      expect(row, t.id).toBeTruthy();
      for (const id of [...(row?.pool ?? []), row?.icon ?? '', ...(row?.lead ? [row.lead] : [])])
        expect(ok.has(id), id).toBe(true);
    }
    for (const round of [1, 2, 3, 4, 5, 6])
      for (const d of gangFiller('disco', round, { instrumentsFree: 3, gold: 200 }, false, true) ?? [])
        expect(ok.has(d.id), d.id).toBe(true);
    for (const id of set?.loot ?? []) expect(TARGET_DEFS.some((d) => d.id === id)).toBe(true);
    expect(throwsSingers('disco', true)).toBe(false);
    expect(lessonDef('seagull', 'disco', true)).toBe('gang_d_moth');
  });

  it('lets only the microphone cobra spit', () => {
    for (const m of set?.members ?? [])
      expect(mayShoot(m.id, 'disco', true), m.id).toBe(m.id === 'gang_d_mic');
  });
});

describe("the Disco's big ones", () => {
  it('has King Groove among its surprises, and a skeleton for each of its own creatures', () => {
    const rigged = specsByPicture('disco');
    const files = rosterFor('disco').map((e) => e.file);
    expect(files).toContain('disco_gorilla');
    for (const f of files.filter((q) => q.startsWith('disco_'))) expect(rigged.has(f), f).toBe(true);
  });

  it('has a rigged Count Glitterball with his own ammunition', () => {
    expect(BOSS_RIG_B.glitter).toBe('glitter_rig');
    expect(BOSS_KINDS_B.glitter_rig.look).toBe('plain');
    expect(statSync(`public/${RIG_PATH('glitter_rig')}`).size).toBeLessThanOrEqual(136 * 1024);
    expect(ammoFor('disco').id).toBe('glitter');
  });
});
