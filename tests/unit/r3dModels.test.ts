import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { Mesh, type BufferGeometry } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';

import { LAUNCHER_CATALOG } from '../../src/scenes/carnival/launchers/catalogRules';
import { MOST_PARTS } from '../../src/r3d/launcher/moves.data';
import { MODEL_IDS, modelPath, type ModelId } from '../../src/r3d/models/launcherModels.data';
import { asLauncher, hasModel, loadModelFor } from '../../src/r3d/models/loadModel';
import { readModel } from '../../src/r3d/models/readModel';

const IDS: readonly ModelId[] = MODEL_IDS;
const file = (id: ModelId) => resolve('public', modelPath(id));
const bytes = (id: ModelId): ArrayBuffer => new Uint8Array(readFileSync(file(id))).buffer;
const triangles = (g: BufferGeometry) => (g.getIndex()?.count ?? 0) / 3;

beforeAll(() => MeshoptDecoder.ready);

describe.each(IDS)('the %s model', (id) => {
  const model = () => asLauncher(id, readModel(bytes(id), MeshoptDecoder));

  it('is within its budget', () => {
    expect(statSync(file(id)).size).toBeLessThanOrEqual(60 * 1024);
    expect(triangles(model().body)).toBeLessThanOrEqual(4000);
    expect(triangles(model().body) + triangles(model().ink)).toBeLessThanOrEqual(8000);
    expect(triangles(model().ammo?.body ?? model().body)).toBeLessThanOrEqual(
      model().ammo ? 600 : 4000,
    );
  });

  it('stands on its pivot with its muzzle a unit up and hands to hold it', () => {
    const m = model();
    expect(m.muzzle.x).toBeCloseTo(0, 2);
    expect(m.muzzle.y).toBeCloseTo(1, 3);
    expect(m.hold.left.x).toBeLessThanOrEqual(m.hold.right.x);
    expect(m.hold.girth).toBeGreaterThan(0.018);
    expect(m.hold.girth).toBeLessThan(0.32);
    expect(m.parts.length).toBeLessThanOrEqual(MOST_PARTS);
    m.body.computeBoundingBox();
    const box = m.body.boundingBox;
    expect(box?.min.y).toBeGreaterThan(-0.1);
    // The rig's muzzle is near the top of a painting; one whose fork or cup sits low (the ogre's spoon) stops short of it.
    expect(box?.max.y).toBeGreaterThan(0.75);
  });

  it('has whole numbers, unit normals and painted colours', () => {
    const { body } = model();
    const n = body.getAttribute('normal');
    const c = body.getAttribute('color');
    const top = Math.max(...(body.getIndex()?.array ?? []));
    expect(top).toBe(n.count - 1);
    for (let i = 0; i < n.count; i++) {
      expect(Math.hypot(n.getX(i), n.getY(i), n.getZ(i))).toBeCloseTo(1, 1);
      expect(c.getX(i) + c.getY(i) + c.getZ(i)).toBeGreaterThan(0);
    }
  });

  it('is a proper GLB that three reads the same way', async () => {
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const { scene } = await loader.parseAsync(bytes(id), '');
    let count = 0;
    scene.traverse((o) => {
      if (o instanceof Mesh) count += triangles(o.geometry as BufferGeometry);
    });
    const { body, ammo } = model();
    expect(count).toBe(triangles(body) + (ammo ? triangles(ammo.body) : 0));
    expect(scene.getObjectByName('muzzle')).toBeDefined();
    expect(scene.getObjectByName('grip_l')).toBeDefined();
  });
});

describe('asking for a model', () => {
  it('has one for every launcher a player meets in the first two worlds, in ladder order', () => {
    expect(IDS.slice(0, 8)).toEqual(LAUNCHER_CATALOG.slice(0, 8).map((row) => row.id));
  });

  it('says null for a launcher with none', async () => {
    expect(hasModel('toString')).toBe(false);
    await expect(loadModelFor('no_such_blaster')).resolves.toBeNull();
  });

  it('refuses a file that is not a GLB', () => {
    expect(() => readModel(new ArrayBuffer(64), MeshoptDecoder)).toThrow('not a GLB');
  });
});
