import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { BOSS_KINDS_B, BOSS_RIG_B } from '../../src/r3d/bossrig/bossB.data';
import { bodyOf } from '../../src/r3d/creatures/pictures';
import { RIG_IDS } from '../../src/r3d/rigged/rigged.data';
import { RIG_KINDS, RIG_OF_GANG } from '../../src/r3d/rigged/rigArt.data';
import { specsByPicture } from '../../src/r3d/rigged/rigSpec';
import {
  BERGS,
  BOXES,
  SHEET,
  SHELF,
  SLIDERS,
  THINGS_TALL,
  THINGS_WIDE,
} from '../../src/r3d/worlds/antarctica/antarctica.data';
import { LATER_VILLAINS } from '../../src/scenes/carnival/bosses/villains.later.data';
import { bergRings } from '../../src/r3d/worlds/antarctica/iceLand';
import {
  fold,
  glintAt,
  lampAt,
  rayAt,
  sliderAt,
  swellAt,
} from '../../src/r3d/worlds/antarctica/iceRules';
import { ANTARCTICA_RIG_IDS } from '../../src/r3d/worlds/antarctica/antarctica.rigs.data';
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
/** The gang that never touches the ice. */
const FLYERS = new Set(['an_flake', 'an_krill', 'an_skua']);
const boxes = Object.entries(BOXES);
const set = setOf('antarctica');
const members = set?.members ?? [];

/** The clip names inside a glb. */
function clipsOf(file: string): string[] {
  const b = readFileSync(file);
  const json = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')) as {
    animations?: { name: string }[];
  };
  return (json.animations ?? []).map((a) => a.name);
}

describe("Antarctica's stage", () => {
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

  it('stands only painted things on the ice, and inside the view', () => {
    for (const p of [...THINGS_TALL, ...THINGS_WIDE]) {
      expect(Object.keys(BOXES)).toContain(p.prop);
      expect(Math.abs(p.x), p.prop).toBeLessThan(1.1);
    }
  });

  it('folds the aurora and lights its rays, never out of bounds', () => {
    for (let t = 0; t < 60; t += 1.7)
      for (let u = 0; u <= 1; u += 0.05) {
        expect(Math.abs(fold(u, t, 0.12, 2))).toBeLessThanOrEqual(0.29);
        const a = rayAt(u, t, 0.12, 2);
        expect(a).toBeGreaterThanOrEqual(0.08);
        expect(a).toBeLessThanOrEqual(1);
      }
  });

  it('sends the wild penguins to the edge, on foot, on their bellies, and in', () => {
    const n = 4;
    for (let i = 0; i < n; i++) {
      let last = -1;
      let [walked, slid, splashed] = [false, false, false];
      // One run of each, from its start.
      const from = ((n - i) % n) * SLIDERS.everyS;
      for (let t = 0; t < SLIDERS.everyS * n * 0.93; t += 0.1) {
        const p = sliderAt(i, n, from + t, SLIDERS.everyS);
        if (!p) continue;
        expect(p.along).toBeGreaterThanOrEqual(last - 1e-9);
        last = p.along;
        walked ||= !p.belly;
        slid ||= p.belly && p.along < 1;
        splashed ||= p.splash > 0;
        // Nobody is seen once the water has closed over them.
        if (p.splash > 0 && p.splash < 0.7) expect(p.a).toBe(0);
      }
      expect([walked, slid, splashed]).toEqual([true, true, true]);
    }
  });

  it('keeps the glitter on the ice and the lamps alight', () => {
    for (let t = 0; t < 30; t += 0.31) {
      const g = glintAt(7, t);
      for (const v of [g.u, g.v, g.a]) {
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(1);
      }
      expect(lampAt(t)).toBeGreaterThan(0.4);
      expect(Math.abs(swellAt(t, 3).roll)).toBeLessThanOrEqual(0.02);
    }
  });

  it('cuts each berg narrower at its top than at its foot, and stands the near things on the shelf', () => {
    for (const b of [...BERGS.tall, ...BERGS.wide]) {
      const rings = bergRings(b, 100, 60);
      const wide = (i: number): number => {
        const xs = (rings[i] ?? []).map((p) => p[0]);
        return Math.max(...xs) - Math.min(...xs);
      };
      expect(wide(rings.length - 1)).toBeLessThan(wide(0));
      // Afloat past the edge of the ice, or frozen in at it.
      expect(b.z < SHELF.edge, String(b.x)).toBe(true);
    }
    for (const p of [...THINGS_TALL, ...THINGS_WIDE])
      expect(p.z, p.prop).toBeGreaterThan(SHELF.edge);
  });

  it('has its row in every table, and its own switch', () => {
    expect(STAGE_SWITCH.antarctica).toBe('antarcticastage');
    expect(Object.values(STAGE_SWITCH).filter((v) => v === 'antarcticastage')).toHaveLength(1);
    expect(inStagePlaces('antarctica')).toBe(true);
    expect(PLACE_STAGES.antarctica?.id).toBe('antarctica');
    expect(LIGHT_ROWS.antarctica?.time).toBe('dusk');
    expect(GROUNDED_PLACES).toContain('antarctica');
    expect(DEPTHFIRE_PLACES).toContain('antarctica');
  });
});

describe("Antarctica's gang", () => {
  it('is ten, with one miniboss, each in its own motion class', () => {
    expect(members).toHaveLength(10);
    expect(members.filter((m) => m.role === 'miniboss')).toHaveLength(1);
    for (const m of members) {
      expect(m.id.startsWith('gang_an_')).toBe(true);
      expect(m.hp).toBeLessThanOrEqual(3);
      expect(targetDef(m.id).hp).toBe(m.hp);
      expect(CLASS_OF[m.id], m.id).toBe(m.motion);
      expect(placeOfMember(m.id)).toBe('antarctica');
      expect(existsSync(`public/sprites/visitors/${m.art.id}.webp`), m.art.id).toBe(true);
    }
    expect(gangFor('antarctica', '', false)).toBe(true);
    expect(gangFor('antarctica', '?gang=0', true)).toBe(false);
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
    expect([...worn].sort()).toEqual([...ANTARCTICA_RIG_IDS].sort());
    for (const id of ANTARCTICA_RIG_IDS) {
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
    const rigged = specsByPicture('antarctica');
    const loot = new Set(set?.loot ?? []);
    for (const [place, , art] of PIECE_ROWS)
      if (place === 'antarctica' && 'id' in art && art.id !== 'golden_fish')
        expect(rigged.has(art.id) || loot.has(art.id), art.id).toBe(true);
    // The bouncy crowd is a body of the gang; the globe and the fish are models of their own.
    expect(bodyOf(`visitor_${BIG_ONE_PICTURE.antarctica ?? ''}`)?.id).toBe('snow_globe');
    expect(rigged.has(BOUNCY_PICTURE.antarctica ?? '')).toBe(true);
    expect(bodyOf('visitor_golden_fish')?.id).toBe('golden_fish');
  });
});

describe("Antarctica's villain", () => {
  it('has a skeleton of his own with every move', () => {
    expect(BOSS_RIG_B.fang).toBe('fang_rig');
    expect(BOSS_KINDS_B.fang_rig).toBeTruthy();
    const file = 'public/r3d/creatures/fang_rig.glb';
    expect(statSync(file).size).toBeLessThanOrEqual(136 * KB);
    const clips = clipsOf(file);
    for (const c of ['idle', 'attack', 'throw', 'hit', 'dizzy', 'defeat', 'gloat'])
      expect(clips, c).toContain(c);
  });

  it('is aimed at in his mouth, clear of his eyes', () => {
    const weak = LATER_VILLAINS.find((v) => v.placeId === 'antarctica')?.weak;
    expect(weak?.y).toBeGreaterThanOrEqual(-0.1);
  });
});
