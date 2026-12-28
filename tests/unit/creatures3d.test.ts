import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import type { BufferGeometry } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';

import {
  CREATURES,
  POSE,
  SLOT,
  creaturePath,
  type CreatureId,
  type CreatureKind,
} from '../../src/r3d/creatures/creatures.data';
import { creaturesAsked, creaturesGone } from '../../src/r3d/creatures/creaturesFlag';
import { poseFor, slotsFor, yawFor, type PoseIn } from '../../src/r3d/creatures/creaturePose';
import { asCreature } from '../../src/r3d/creatures/creatureShape';
import { readModel } from '../../src/r3d/models/readModel';

const IDS = Object.keys(CREATURES) as CreatureId[];
const file = (id: CreatureId) => resolve('public', creaturePath(id));
const read = (id: CreatureId) =>
  readModel(new Uint8Array(readFileSync(file(id))).buffer, MeshoptDecoder);
const triangles = (g: BufferGeometry) => (g.getIndex()?.count ?? 0) / 3;

beforeAll(() => MeshoptDecoder.ready);

describe.each(IDS)('the %s', (id) => {
  const kind: CreatureKind = CREATURES[id];

  it('is within its budget', () => {
    expect(statSync(file(id)).size).toBeLessThanOrEqual(60 * 1024);
    expect(triangles(read(id).body)).toBeLessThanOrEqual(1500);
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
    const files = readdirSync(resolve('public/r3d/creatures')).map((f) => f.replace('.glb', ''));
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
});
