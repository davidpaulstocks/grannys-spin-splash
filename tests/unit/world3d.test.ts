import { describe, expect, it } from 'vitest';

import { creaturesAsked } from '../../src/r3d/creatures/creaturesFlag';
import { dioramaAsked } from '../../src/r3d/diorama/dioramaFlag';
import { r3dWanted } from '../../src/r3d/r3dFlag';
import { assignArm } from '../../src/systems/experiments';
import { WORLD3D_EXPERIMENT } from '../../src/systems/experiments.data';
import { capable, fpsBucket, resolveWorld3d } from '../../src/r3d/world3d/world3dRules';

const SEEDS = 20_000;

describe('who is dealt the 3D game', () => {
  const yes = () => true;
  const no = () => false;
  it('is dealt 50/50 from the seed and keeps the arm', () => {
    const seeds = Array.from({ length: SEEDS }, (_, i) => 1 + ((i * 2654435761) % 0x7fffffff));
    const on = seeds.filter((s) => assignArm(s, WORLD3D_EXPERIMENT) === 'on').length / SEEDS;
    expect(on).toBeGreaterThan(0.48);
    expect(on).toBeLessThan(0.52);
    expect(assignArm(7, WORLD3D_EXPERIMENT)).toBe(assignArm(7, WORLD3D_EXPERIMENT));
  });
  it('plays 2D with the kill switch off, whatever else is asked', () => {
    expect(resolveWorld3d(false, 'on', yes, () => 'on')).toBe('off');
  });
  it('a test link forces an arm, even on a device that could not be dealt it', () => {
    expect(resolveWorld3d(true, 'on', no, () => 'off')).toBe('on');
    expect(resolveWorld3d(true, 'off', yes, () => 'on')).toBe('off');
  });
  it('a device that cannot run it is in neither arm ("auto")', () => {
    expect(resolveWorld3d(true, undefined, no, () => 'on')).toBe('auto');
  });
  it('a capable device gets its dealt arm', () => {
    expect(resolveWorld3d(true, undefined, yes, () => 'on')).toBe('on');
    expect(resolveWorld3d(true, undefined, yes, () => 'off')).toBe('off');
  });
});

describe('what a device must say', () => {
  it('needs WebGL 2', () => {
    expect(capable({ webgl2: false, memoryGb: 8, cores: 8 })).toBe(false);
  });
  it('turns away 2 GB or 2 cores, and lets a browser that does not say through', () => {
    expect(capable({ webgl2: true, memoryGb: 2, cores: 8 })).toBe(false);
    expect(capable({ webgl2: true, memoryGb: 4, cores: 2 })).toBe(false);
    expect(capable({ webgl2: true, memoryGb: 4, cores: 4 })).toBe(true);
    expect(capable({ webgl2: true, memoryGb: 0, cores: 0 })).toBe(true);
  });
});

describe('the frame-rate buckets', () => {
  it('fall at 20 and 30', () => {
    expect([5, 19.9, 20, 29.9, 30, 60].map(fpsBucket)).toEqual([
      'lt20',
      'lt20',
      '20',
      '20',
      '30',
      '30',
    ]);
  });
});

describe('the 3D flags follow the arm and nothing else in a plain build', () => {
  it('the arm turns on the overlay, the diorama and the creatures with no link', () => {
    expect(r3dWanted('', false, false, true)).toBe(true);
    expect(dioramaAsked('', false, true, true)).toBe(true);
    expect(creaturesAsked('', false, true, true)).toBe(true);
  });
  it('the 2D arm and a plain build have none of them, and the links stay off', () => {
    expect(r3dWanted('?r3d=1', false, false, false)).toBe(false);
    expect(dioramaAsked('?diorama=1', false, true, false)).toBe(false);
    expect(creaturesAsked('?diorama=1&creatures3d=1', false, true, false)).toBe(false);
  });
  it('test links still work with the arm off', () => {
    expect(r3dWanted('?r3d=1', true, false, false)).toBe(true);
    expect(dioramaAsked('?diorama=1', true, true, false)).toBe(true);
    expect(creaturesAsked('?diorama=1&creatures3d=1', true, true, false)).toBe(true);
  });
  it('the creatures never play without the diorama', () => {
    expect(creaturesAsked('', false, true, false)).toBe(false);
  });
});
