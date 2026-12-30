import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import type { BufferGeometry } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';

import {
  CREATURES,
  creaturePath,
  type CreatureId,
  type CreatureKind,
} from '../../src/r3d/creatures/cast.data';
import { CROWD, POSE, SLOT, SLOT_FAR } from '../../src/r3d/creatures/creatures.data';
import { creaturesAsked, creaturesGone } from '../../src/r3d/creatures/creaturesFlag';
import { poseFor, slotsFor, yawFor, type PoseIn } from '../../src/r3d/creatures/creaturePose';
import { asCreature, faceOf } from '../../src/r3d/creatures/creatureShape';
import { easeCrowd, inkFor } from '../../src/r3d/creatures/crowd';
import { readKey } from '../../src/r3d/creatures/pictures';
import { portraitFrame } from '../../src/r3d/creatures/portraitRules';
import { readModel } from '../../src/r3d/models/readModel';

import { isBossRig } from '../../src/r3d/rigged/boss/bossRig';
import { RIG_IDS } from '../../src/r3d/rigged/rigged.data';

/** The villains with a skeleton have their own test (`boss3d.test.ts`). */
const IDS = (Object.keys(CREATURES) as CreatureId[]).filter((id) => !isBossRig(id));
const file = (id: CreatureId) => resolve('public', creaturePath(id));
const read = (id: CreatureId) =>
  readModel(new Uint8Array(readFileSync(file(id))).buffer, MeshoptDecoder);
const triangles = (g: BufferGeometry) => (g.getIndex()?.count ?? 0) / 3;

beforeAll(() => MeshoptDecoder.ready);

describe.each(IDS)('the %s', (id) => {
  const kind: CreatureKind = CREATURES[id];

  it('is within its budget', () => {
    expect(statSync(file(id)).size).toBeLessThanOrEqual((id === 'crow_bar' ? 130 : 60) * 1024);
    expect(triangles(read(id).body)).toBeLessThanOrEqual(
      id === 'crow_bar' ? 9500 : /^(singer_|crow_bar|crow_cage|moth_squad)/.test(id) ? 3600 : 1500,
    );
  });

  it('fills its painting and no more, round the middle', () => {
    const { body } = read(id);
    body.computeBoundingBox();
    const box = body.boundingBox;
    if (!box) throw new Error('no box');
    for (const v of [box.min.x, box.min.y, box.max.x, box.max.y])
      expect(Math.abs(v)).toBeLessThanOrEqual(0.56);
    expect(Math.max(box.max.x - box.min.x, box.max.y - box.min.y)).toBeGreaterThan(0.8);
    // A real body, not a card.
    expect(box.max.z - box.min.z).toBeGreaterThan(0.25);
  });

  it('has a point for every limb that swings, and says so on its vertices', () => {
    const model = read(id);
    const names = model.pieces.map((p) => p.name);
    for (const limb of Object.keys(kind.limbs)) {
      expect(names).toContain(limb);
      expect(model.points.has(`limb_${limb}`)).toBe(true);
    }
    const { body } = asCreature(kind, model);
    const limb = body.getAttribute('aLimb');
    const moving = Array.from({ length: limb.count }, (_, i) => limb.getY(i)).some((v) => v !== 0);
    expect(moving).toBe(Object.keys(kind.limbs).length > 0);
    expect(model.pieces.reduce((n, p) => n + p.count, 0)).toBe(limb.count);
  });
});

describe('the creatures', () => {
  it('have a file each and no file without a creature', () => {
    const files = readdirSync(resolve('public/r3d/creatures'))
      .map((f) => f.replace('.glb', ''))
      .filter((f) => !(RIG_IDS as readonly string[]).includes(f));
    expect(files.sort()).toEqual([...IDS].sort());
  });

  it('play only on the diorama, by their own link, where test links work', () => {
    expect(creaturesAsked('?diorama=1&creatures3d=1', true, true)).toBe(true);
    expect(creaturesAsked('?creatures3d=1', true, true)).toBe(false);
    expect(creaturesAsked('?diorama=1', true, true)).toBe(false);
    expect(creaturesAsked('?diorama=1&creatures3d=1', false, true)).toBe(false);
    expect(creaturesAsked('?diorama=1&creatures3d=1', true, false)).toBe(false);
    creaturesGone('slow');
    expect(creaturesAsked('?diorama=1&creatures3d=1', true, true)).toBe(false);
    creaturesGone('');
  });
});

const still: PoseIn = { vx: 0, vy: 0, ageS: 1, phase: 0.2, aim: null, squash: 0, flungS: 0 };
const duck: CreatureKind = CREATURES.rubber_duck;

describe('how a creature holds itself', () => {
  it('faces the way it travels, and stands turned when it is still', () => {
    expect(yawFor(duck, { ...still, vx: 400 })).toBeCloseTo(duck.turn);
    expect(yawFor(duck, { ...still, vx: -400 })).toBeCloseTo(-duck.turn);
    expect(Math.abs(yawFor(duck, still))).toBeCloseTo(duck.rest);
  });

  it('looks toward the aim, never far', () => {
    const left = yawFor(duck, { ...still, aim: { x: -5000, y: 0 } });
    const right = yawFor(duck, { ...still, aim: { x: 5000, y: 0 } });
    expect(right - left).toBeCloseTo(POSE.aimYaw * 2);
  });

  it('rocks back from a hit and tumbles when flung', () => {
    const calm = poseFor(duck, still, 0);
    const hit = poseFor(duck, { ...still, squash: 1 }, 0);
    expect(hit.pitch).toBeLessThan(calm.pitch);
    expect(hit.deep).toBeGreaterThan(calm.deep);
    const gone = poseFor(duck, { ...still, flungS: 0.4 }, 0);
    expect(gone.pitch).toBeLessThan(-2);
  });
});

describe('the depth slots', () => {
  const eye = 1500;
  const sizes = [130, 90, 0, 300, 130];
  const slots = slotsFor(sizes, eye);

  it('stand one behind the other and never cut into each other', () => {
    slots.forEach((s, i) => {
      const next = slots[i + 1];
      if (!next) return;
      const back = s.z - ((sizes[i] ?? 0) * SLOT * s.k) / 2;
      const front = next.z + ((sizes[i + 1] ?? 0) * SLOT * next.k) / 2;
      expect(back).toBeGreaterThanOrEqual(front - 1e-6);
    });
  });

  it('show everything exactly where and as large as on the play plane', () => {
    for (const s of slots) expect(s.k / (1 - s.z / eye)).toBeCloseTo(1, 9);
  });

  it('keep a long line inside the lens, showing it the same', () => {
    const long = slotsFor(new Array<number>(30).fill(140), eye);
    expect(long.at(-1)?.k).toBeCloseTo(SLOT_FAR, 9);
    for (const s of long) expect(s.k / (1 - s.z / eye)).toBeCloseTo(1, 9);
    expect(long[0]?.z).toBeLessThan(eye * 0.95);
  });
});

describe('which model a picture stands for', () => {
  it('reads the visitors, the singers, the villain and the golden copies', () => {
    expect(readKey('visitor_cat')).toEqual({ id: 'cat', face: 'ok', gold: false });
    expect(readKey('carn_reg_dust_bunny_flung')?.face).toBe('hit');
    expect(readKey('carn_leader_garden')).toMatchObject({ id: 'singer_garden', face: 'ok' });
    expect(readKey('carn_leader_sad_garden')?.face).toBe('sad');
    expect(readKey('visitor_crow_bar_windup')).toMatchObject({ id: 'crow_bar', face: 'wind' });
    expect(readKey('visitor_crow_bar_defeated')?.face).toBe('sad');
    expect(readKey('bm-balloon')?.id).toBe('bm_balloon');
    expect(readKey('golden_painted_pigeon')).toMatchObject({ id: 'pigeon', gold: true });
    expect(readKey('golden:visitor_cat:__BASE')).toMatchObject({ id: 'cat', gold: true });
  });

  it('leaves every other picture alone', () => {
    for (const k of [
      'carn_leader_office',
      'visitor_cupcake',
      'carn_halo',
      'visitor_crow_bar_x',
      '',
    ])
      expect(readKey(k)).toBeNull();
  });

  it('knows which faces a part shows with', () => {
    expect(['body', 'ok_a', 'hit_a', 'sad_a', 'wind_a', 'nosad_a'].map(faceOf)).toEqual([
      0, 1, 2, 3, 4, 5,
    ]);
  });
});

describe('a bunch', () => {
  const at = (x: number, y: number) => ({ x, y, size: 100 });

  it('leaves the front one and the loners be, and eases the rest a little aside', () => {
    const [front, back, far] = easeCrowd([at(0, 0), at(30, 0), at(500, 0)]);
    expect(front).toEqual({ crowd: 0, dx: 0, dy: 0 });
    expect(far?.crowd).toBe(0);
    expect(back?.dx).toBeGreaterThan(0);
    expect(back?.dx).toBeLessThanOrEqual(100 * CROWD.aside + 1e-9);
  });

  it('eases smoothly to nothing at its reach', () => {
    const just = easeCrowd([at(0, 0), at(100 * CROWD.near - 0.01, 0)])[1];
    expect(just?.crowd).toBeLessThan(0.001);
    expect(just?.dx).toBeLessThan(0.01);
  });

  it('thins the Ink as it grows', () => {
    expect(inkFor(1, true)).toBeGreaterThan(inkFor(30, true));
    expect(inkFor(1, false)).toBe(inkFor(30, false));
  });
});

describe('the villain', () => {
  it('raises his arms to throw and lets them hang when hurt and beaten', () => {
    const swing = (face: 'ok' | 'wind' | 'hit' | 'sad') =>
      poseFor(CREATURES.crow_bar, still, 0, face).swing;
    expect(swing('wind')).toBeGreaterThan(swing('ok') + 1);
    expect(swing('hit')).toBeLessThan(swing('ok') - 1);
    expect(swing('sad')).toBeLessThan(swing('hit'));
  });
});

it('a baked turn goes there and back over all its pictures', () => {
  const seen = new Set(Array.from({ length: 200 }, (_, i) => portraitFrame(i * 40, 0)));
  expect([...seen].sort()).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
});
