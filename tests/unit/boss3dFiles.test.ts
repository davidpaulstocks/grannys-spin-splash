// @vitest-environment node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { beforeAll, describe, expect, it, vi } from 'vitest';

import type { CreatureView } from '../../src/r3d/creatures/CreatureBatch';
import { bakeRig, type BakedRig } from '../../src/r3d/rigged/baked/bakeRig';
import type { AnimOut } from '../../src/r3d/rigged/baked/BakedAnim';
import { BAKE } from '../../src/r3d/rigged/baked/baked.data';
import { BOSS_CLIPS, BOSS_RIGS, type BossRigId } from '../../src/r3d/rigged/boss/boss3d.data';
import { restShape } from '../../src/r3d/rigged/boss/bossShape';
import { boneCalled, HeadTrack } from '../../src/r3d/rigged/boss/HeadTrack';
import { loadRig, type RigTemplate } from '../../src/r3d/rigged/loadRig';
import type { ClipName } from '../../src/r3d/rigged/rigged.data';

const SIZE = 374;
const CLIPS: readonly ClipName[] = [
  'idle',
  'walk',
  'wind',
  'throw',
  'hit',
  'dizzy',
  'gloat',
  'defeat',
];
const square: CreatureView = {
  at: { x: 0, y: 0, z: 0 },
  wide: SIZE,
  tall: SIZE,
  deep: SIZE,
  yaw: 0,
  pitch: 0,
  roll: 0,
  swing: 0,
  face: 'ok',
  solid: 1,
  tint: [1, 1, 1],
};

/** The files themselves, read as the game reads them. */
describe.each(Object.keys(BOSS_RIGS) as BossRigId[])('the file of %s', (id) => {
  let tpl: RigTemplate;
  let rig: BakedRig;
  beforeAll(async () => {
    vi.stubGlobal('fetch', async (path: string) => {
      const b = readFileSync(resolve('public', path));
      return {
        ok: true,
        arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length),
      };
    });
    const got = await loadRig(BOSS_RIGS[id].rig);
    vi.unstubAllGlobals();
    if (!got) throw new Error('no rig');
    tpl = got;
    const baked = bakeRig(tpl);
    if (!baked) throw new Error('no bake');
    rig = baked;
  });

  const playing = (clip: ClipName, s: number): AnimOut => {
    const c = rig.clips.get(clip);
    if (!c) throw new Error(clip);
    const row: AnimOut['a'] = [c.start, c.len, s * BAKE.fps, c.loop ? 1 : 0];
    return { a: row, b: row, mix: 0, clip, clipS: s, phase: 0 };
  };

  it('has every clip he plays, no more triangles than his budget and a head to aim at', () => {
    expect([...tpl.clips.keys()].sort()).toEqual([...CLIPS].sort());
    expect((rig.body.getIndex()?.count ?? 0) / 3).toBeLessThanOrEqual(5200);
    expect(rig.bones).toBeLessThanOrEqual(24);
    expect(boneCalled(tpl, 'head')).toBeGreaterThanOrEqual(0);
  });

  it('keeps his head within the ring of the weak spot as he stands and as he walks', () => {
    for (const clip of ['idle', 'walk'] as const)
      for (let s = 0; s < (rig.clips.get(clip)?.duration ?? 0); s += 0.1) {
        const at = new HeadTrack(rig, tpl).step(playing(clip, s), square, SIZE, 0);
        expect(Math.hypot(at.x, at.y + 0.2 * SIZE)).toBeLessThan(0.12 * SIZE);
      }
  });

  it('never lets the ring stray further than its leash, whatever he does and however he is turned', () => {
    const far = BOSS_CLIPS.head.most * SIZE * Math.SQRT2 + 1e-6;
    for (const clip of CLIPS)
      for (const roll of [-1, 0, 1]) {
        const at = new HeadTrack(rig, tpl).step(playing(clip, 0.4), { ...square, roll }, SIZE, 0);
        expect(Math.hypot(at.x, at.y + 0.2 * SIZE)).toBeLessThanOrEqual(far);
      }
  });

  it('stands still as a plain model of the same size', () => {
    const shape = restShape(tpl);
    if (!shape) throw new Error('no shape');
    shape.body.computeBoundingBox();
    const box = shape.body.boundingBox;
    if (!box) throw new Error('no box');
    for (const v of [box.min.x, box.min.y, box.max.x, box.max.y])
      expect(Math.abs(v)).toBeLessThan(0.7);
    expect(box.max.y - box.min.y).toBeGreaterThan(0.8);
    expect(box.max.z - box.min.z).toBeGreaterThan(0.25);
    expect(shape.ink.getIndex()?.count).toBe(tpl.inkIndices);
  });
});
