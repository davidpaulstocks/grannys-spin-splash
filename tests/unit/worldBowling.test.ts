import { existsSync, readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { BOSS_KINDS_B, BOSS_RIG_B } from '../../src/r3d/bossrig/bossB.data';
import { readBoss } from '../../src/r3d/bossrig/bossB';
import { dioramaWanted } from '../../src/r3d/diorama/dioramaFlag';
import { RIG_KINDS, RIG_OF_GANG } from '../../src/r3d/rigged/rigArt.data';
import { RIG_IDS } from '../../src/r3d/rigged/rigged.data';
import { specsByPicture } from '../../src/r3d/rigged/rigSpec';
import { GARDEN_AIR } from '../../src/r3d/worlds/airSpec';
import {
  BOWL_BOXES,
  BOWL_LIFE,
  BOWL_SIZE,
  BOWL_TALL,
  BOWL_WIDE,
  BOWLING_AIR,
  BOWLING_PARAM,
  TEN_PINS,
} from '../../src/r3d/worlds/bowling/bowling.data';
import { BOWL_RIG_IDS } from '../../src/r3d/worlds/bowling/bowlingRigs.data';
import { ballShare, pinPose, strikeLength } from '../../src/r3d/worlds/bowling/strikeRules';
import { PLACE_STAGES } from '../../src/r3d/worlds/placeStages';
import { STAGE_SWITCH } from '../../src/r3d/worlds/stagePlaces.data';
import { VILLAINS } from '../../src/scenes/carnival/bosses/villains.data';
import { gangFiller } from '../../src/scenes/carnival/gang/gangFiller';
import { lessonDef, mayShoot, throwsSingers } from '../../src/scenes/carnival/gang/gangRules';
import { CLASS_OF, GROUNDED_PLACES } from '../../src/scenes/carnival/grounded/grounded.data';
import { rosterFor } from '../../src/scenes/carnival/surprise/bigRoster.data';
import { targetDef } from '../../src/scenes/carnival/targets.data';
import { WAVE_THEMES } from '../../src/scenes/carnival/waves/waveThemes.data';
import { placeOfMember, setOf } from '../../src/scenes/carnival/worlds/gangSets';

const set = setOf('bowling');
const members = set?.members ?? [];

describe("the Bowling Alley's stage", () => {
  it('keeps every prop inside the picture, no two on one pixel', () => {
    const boxes = Object.entries(BOWL_BOXES);
    for (const [a, [ax, ay, aw, ah]] of boxes) {
      expect(ax + aw, a).toBeLessThanOrEqual(BOWL_SIZE.w);
      expect(ay + ah, a).toBeLessThanOrEqual(BOWL_SIZE.h);
      for (const [b, [bx, by, bw, bh]] of boxes) {
        if (a >= b) continue;
        expect(ax + aw <= bx || bx + bw <= ax || ay + ah <= by || by + bh <= ay, `${a} / ${b}`).toBe(true);
      }
    }
  });
  it('stands only painted props in either shape', () => {
    for (const p of [...BOWL_TALL, ...BOWL_WIDE]) {
      expect(Object.hasOwn(BOWL_BOXES, p.prop), p.prop).toBe(true);
      expect(p.h).toBeGreaterThan(0);
    }
  });
  it('is in the registry with its own switch and its own air', () => {
    expect(PLACE_STAGES.bowling).toBeDefined();
    expect(STAGE_SWITCH.bowling).toBe(BOWLING_PARAM);
    expect(dioramaWanted('bowling')).toBe(true);
    expect(BOWLING_AIR).not.toBe(GARDEN_AIR);
    expect(BOWLING_AIR.DAPPLE).toBeNull();
  });
});

describe('a strike down the far lane', () => {
  it('rolls the ball from the line to the pit, once', () => {
    expect(ballShare(-1)).toBe(-1);
    expect(ballShare(0)).toBe(0);
    expect(ballShare(BOWL_LIFE.rollS)).toBe(1);
    expect(ballShare(BOWL_LIFE.rollS + 0.01)).toBe(-1);
  });
  it('knocks all ten down after the ball is there, and stands them up again', () => {
    expect(TEN_PINS).toHaveLength(10);
    TEN_PINS.forEach((_, i) => {
      expect(pinPose(BOWL_LIFE.rollS * 0.9, i, 3)).toEqual({ dx: 0, dy: 0, turn: 0, size: 1 });
      const down = pinPose(BOWL_LIFE.rollS + BOWL_LIFE.fallS + BOWL_LIFE.downS * 0.9, i, 3);
      expect(Math.abs(down.turn)).toBeGreaterThan(1.4);
      const back = pinPose(strikeLength(), i, 3);
      expect(back.dy).toBeCloseTo(0);
      expect(back.turn).toBe(0);
      expect(back.size).toBe(1);
    });
  });
});

describe('the Gutter Gang', () => {
  it('is ten with one miniboss, each its own rigged body, grounded as it says', () => {
    expect(members).toHaveLength(10);
    expect(members.filter((m) => m.role === 'miniboss').map((m) => m.id)).toEqual(['gang_bw_king']);
    expect(GROUNDED_PLACES).toContain('bowling');
    const rigs = members.map((m) => RIG_OF_GANG[m.id]?.rig);
    expect(new Set(rigs).size).toBe(10);
    for (const m of members) {
      expect(targetDef(m.id).hp).toBe(m.hp);
      expect(CLASS_OF[m.id], m.id).toBe(m.motion);
      expect(placeOfMember(m.id)).toBe('bowling');
      expect(existsSync(`public/sprites/visitors/${m.art.id}.webp`), m.art.id).toBe(true);
      if (m.art.type === 'regular') expect(existsSync(`public/sprites/visitors/${m.art.id}_flung.webp`)).toBe(true);
    }
  });
  it('shares no body with another world', () => {
    for (const [id, spec] of Object.entries(RIG_OF_GANG))
      if (!id.startsWith('gang_bw_')) expect(BOWL_RIG_IDS as readonly string[]).not.toContain(spec.rig);
  });
  it('fills every theme and the filler from itself and its gold only', () => {
    const ok = new Set([...members.map((m) => m.id), ...(set?.loot ?? [])]);
    for (const t of WAVE_THEMES) {
      const row = set?.themes[t.id];
      expect(row, t.id).toBeTruthy();
      for (const id of [...(row?.pool ?? []), row?.icon ?? '', ...(row?.lead ? [row.lead] : [])])
        expect(ok.has(id), id).toBe(true);
    }
    for (const round of [1, 2, 3, 4, 5, 6])
      for (const d of gangFiller('bowling', round, { instrumentsFree: 3, gold: 200 }, false, true) ?? [])
        expect(ok.has(d.id), d.id).toBe(true);
    for (const d of gangFiller('bowling', 1, { instrumentsFree: 3, gold: 200 }, true, true) ?? [])
      expect(set?.early).toContain(d.id);
  });
  it('lets only the Fizz Rocket throw, and gives the lessons bodies of its own', () => {
    for (const m of members) expect(mayShoot(m.id, 'bowling', true), m.id).toBe(m.role === 'shooter');
    expect(lessonDef('rubber_duck', 'bowling', true)).toBe('gang_bw_pin');
    expect(lessonDef('seagull', 'bowling', true)).toBe('gang_bw_moth');
    expect(throwsSingers('bowling', true)).toBe(false);
  });
  it('every big surprise of the alley has a modelled body', () => {
    const worn = specsByPicture('bowling');
    for (const e of rosterFor('bowling'))
      expect(worn.has(e.file) || existsSync(`public/r3d/creatures/${e.file}.glb`), e.file).toBe(true);
  });
});

describe('the files', () => {
  const read = (id: string): { size: number; clips: string[]; bones: number } => {
    const f = readFileSync(`public/r3d/creatures/${id}.glb`);
    const json = JSON.parse(f.subarray(20, 20 + f.readUInt32LE(12)).toString()) as {
      animations: { name: string }[];
      skins: { joints: number[] }[];
    };
    return { size: f.length, clips: json.animations.map((a) => a.name), bones: json.skins[0]?.joints.length ?? 0 };
  };
  it('carry the clips their way of moving needs, within the limits', () => {
    for (const m of members) {
      const spec = RIG_OF_GANG[m.id];
      if (!spec) throw new Error(m.id);
      const f = read(spec.rig);
      expect(f.size, spec.rig).toBeLessThan(64 * 1024);
      expect(f.bones).toBeLessThanOrEqual(12);
      const moves = spec.motion === 'fly' ? ['fly'] : ['walk', 'run'];
      expect([...f.clips].sort()).toEqual(['attack', 'defeat', 'dizzy', 'hit', 'idle', ...moves].sort());
      expect(RIG_IDS).toContain(spec.rig);
      expect(RIG_KINDS[spec.rig]).toBeDefined();
    }
  });
});

describe('Sir Gutterball', () => {
  it('has a body for every painted pose', () => {
    expect(BOSS_RIG_B.gutter).toBe('gutter_rig');
    expect(BOSS_KINDS_B.gutter_rig).toBeDefined();
    const poses = Object.values(VILLAINS.find((v) => v.placeId === 'bowling')?.poses ?? {}) as string[];
    expect(poses.length).toBeGreaterThan(3);
    for (const pose of poses) expect(readBoss(`visitor_${pose}`)?.spec.rig, pose).toBe('gutter_rig');
  });
});
