import { describe, expect, it } from 'vitest';

import { DRAMA, RIG_KINDS, RIG_OF_GANG } from '../../src/r3d/rigged/rigArt.data';
import { RIG_IDS } from '../../src/r3d/rigged/rigged.data';
import { backOut, rigPose, type PoseIn, type PoseOut } from '../../src/r3d/rigged/rigPose';
import { resolveClip, stepClip, startFor, type DriveIn } from '../../src/r3d/rigged/clipRules';
import { rowsFor } from '../../src/r3d/rigged/baked/bakeRig';
import { specOf } from '../../src/r3d/rigged/rigSpec';
import { isAiming, isModelled, setAiming, setModelled } from '../../src/r3d/rigged/aimSeam';

const base: PoseIn = {
  yaw: 0.4,
  turning: 0,
  pitch: 0,
  roll: 0,
  clip: 'walk',
  clipS: 1,
  ageS: 5,
  flungS: 0,
  squash: 0,
  dir: 1,
  hops: false,
  phase: 0,
  wind: 0,
};
const out = (): PoseOut => ({ yaw: 0, pitch: 0, roll: 0, sx: 1, sy: 1, sz: 1 });

describe('rig pose', () => {
  it('keeps the heading it was given when nothing special happens', () => {
    const o = rigPose(base, out());
    expect(o.yaw).toBeCloseTo(0.4);
    expect(o.sx).toBe(1);
  });
  it('comes in out of the depth: small, then full, with an overshoot', () => {
    const early = rigPose({ ...base, ageS: 0.05 }, out());
    expect(early.sx).toBeLessThan(0.7);
    const mid = rigPose({ ...base, ageS: DRAMA.arrive.s * 0.7 }, out());
    expect(mid.sx).toBeGreaterThan(0.9);
    expect(backOut(1, 1.5)).toBeCloseTo(1);
    expect(Math.max(...[0.5, 0.6, 0.7, 0.8, 0.9].map((t) => backOut(t, 1.5)))).toBeGreaterThan(1);
  });
  it('leans into a turn, the way it is turning', () => {
    const left = rigPose({ ...base, turning: 0.8 }, out());
    const right = rigPose({ ...base, turning: -0.8 }, out());
    expect(left.roll).toBeLessThan(0);
    expect(right.roll).toBeGreaterThan(0);
    expect(left.sy).toBeLessThan(1);
  });
  it('swells at the camera while it winds up a throw', () => {
    const o = rigPose({ ...base, clip: 'attack', wind: 0.5, clipS: 0.5 }, out());
    expect(o.sx).toBeGreaterThan(1.1);
    expect(o.pitch).toBeGreaterThan(0.2);
  });
  it('turns whole turns when flung, and grows as it comes at the eye', () => {
    const o = rigPose({ ...base, flungS: 0.6 }, out());
    expect(Math.abs(o.pitch)).toBeGreaterThan(Math.PI * 2 * 0.5);
    expect(o.sx).toBeGreaterThan(1.2);
    const later = rigPose({ ...base, flungS: 1.2 }, out());
    expect(Math.abs(later.yaw - base.yaw)).toBeGreaterThan(Math.PI * 2);
  });
  it('stretches a hopper in the air and squashes it on the ground', () => {
    const air = rigPose({ ...base, hops: true, phase: 0.25 }, out());
    const ground = rigPose({ ...base, hops: true, phase: 0.75 }, out());
    expect(air.sy).toBeGreaterThan(1);
    expect(ground.sy).toBeLessThan(1);
  });
});

describe('the gang has a body each', () => {
  it('every rig named is a rig and has a kind', () => {
    for (const s of Object.values(RIG_OF_GANG)) expect(RIG_IDS).toContain(s.rig);
    for (const id of RIG_IDS) expect(RIG_KINDS[id]).toBeDefined();
  });
  it('picks a rig by gang id first, and the crows by their picture', () => {
    expect(specOf({ body: null, target: { def: { id: 'gang_pip' } } }, true)?.rig).toBe('pip');
    expect(specOf({ body: null, target: { def: { id: 'gang_pip' } } }, false)).toBeNull();
    expect(specOf({ body: null, target: null }, true)).toBeNull();
  });
  it('the seams remember per creature', () => {
    const t = {};
    setAiming(t, true);
    setModelled(t, true);
    expect(isAiming(t)).toBe(true);
    expect(isModelled(t)).toBe(true);
    setModelled(t, false);
    expect(isModelled(t)).toBe(false);
  });
});

describe('clips for the whole gang', () => {
  const calm: DriveIn = { flung: false, squash: 0, speed: 0, motion: 'ground', attacking: false };
  it('breaks into a run when it hurries, and reels after a hit that did not finish it', () => {
    expect(stepClip(startFor(false), { ...calm, speed: 500 }, 0.016).state.clip).toBe('run');
    const hit = stepClip(startFor(false), { ...calm, squash: 1, wounded: true }, 0.016);
    expect(hit.state.clip).toBe('hit');
    const after = stepClip({ ...hit.state, ageS: 1 }, { ...calm, squash: 0.2, wounded: true }, 0.016);
    expect(after.state.clip).toBe('dizzy');
  });
  it('pops up first when it has a pop clip, and falls back to its kin when a clip is missing', () => {
    expect(startFor(true).clip).toBe('pop');
    const has = (c: string): boolean => ['idle', 'walk', 'hit'].includes(c);
    expect(resolveClip('run', has)).toBe('walk');
    expect(resolveClip('dizzy', has)).toBe('hit');
    expect(resolveClip('attack', (c) => c === 'idle')).toBe('idle');
    expect(resolveClip('fly', () => false)).toBeNull();
  });
  it('bakes a loop without the repeat of its first row, a one-shot with its last', () => {
    expect(rowsFor(1, true)).toBe(24);
    expect(rowsFor(1, false)).toBe(25);
  });
});
