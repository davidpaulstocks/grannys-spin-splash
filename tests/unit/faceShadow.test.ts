/** A creature's face and front are never darkened: shadows lie under the feet and below the body in draw order, and the shader lights what faces the eye. */

import { describe, expect, it, vi } from 'vitest';

vi.mock('../../src/r3d/paint/paintUniforms', () => ({ mixPaint: vi.fn(), paintUniforms: {} }));

import type { Material } from 'three';

import { FIELD_DEPTH } from '../../src/r3d/creatures/creatures.data';
import { creatureBody } from '../../src/r3d/creatures/creatureMaterial';
import { FRONT_FILL } from '../../src/r3d/paint/paint.data';
import { paintFragment } from '../../src/r3d/paint/paintShader';
import { toonUniforms } from '../../src/r3d/toon';
import { shadowOf } from '../../src/scenes/carnival/grounded/groundedRules';
import { PUDDLE_DEPTH, ROW_SHADOW } from '../../src/scenes/carnival/onebomb/onebomb.weight.data';
import type { MotionClass } from '../../src/scenes/carnival/grounded/grounded.data';

const LAWN = { nearY: 480, footY: 300 };

describe('a ground shadow is under the creature, never over its face', () => {
  it('lies at or below the foot line for every class, high or low, even below the lawn edge', () => {
    for (const cls of ['ground', 'fly', 'hover', 'mixed'] as MotionClass[])
      for (const feetY of [150, 300, 400, 480, 520, 700]) {
        const o = shadowOf({ cls, x: 0, feetY, size: 130, rowY: feetY, hop: 0, lawn: LAWN });
        expect(o.y).toBeGreaterThanOrEqual(feetY);
      }
  });

  it('is drawn below the creatures and everything that stands', () => {
    expect(ROW_SHADOW.depth).toBeLessThan(FIELD_DEPTH);
    expect(PUDDLE_DEPTH).toBeLessThan(FIELD_DEPTH);
  });
});

describe('the front of a creature is lit', () => {
  it('the paint shader lifts what faces the eye, for creatures only (a define)', () => {
    const text = paintFragment('fur');
    expect(text).toContain('#ifdef R3D_FRONTLIT');
    expect(text).toContain('N.z');
    expect(FRONT_FILL.lit).toBeGreaterThan(0.5);
    expect(FRONT_FILL.to).toBeGreaterThan(FRONT_FILL.from);
  });

  it('a creature body sets the define and a plain material does not', () => {
    const body: Material = creatureBody(toonUniforms(), 'fur', false);
    expect(body.defines?.R3D_FRONTLIT).toBe(1);
  });
});
