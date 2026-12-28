/** The creatures' shader is the launcher's with lines put in front and between: both must still hold together. */

import { describe, expect, it, vi } from 'vitest';

vi.mock('../../src/r3d/paint/paintUniforms', () => ({ mixPaint: vi.fn(), paintUniforms: {} }));

import type { Material } from 'three';

import { creatureBody, creatureInk } from '../../src/r3d/creatures/creatureMaterial';
import { toonUniforms } from '../../src/r3d/toon';

const vertexOf = (m: Material): string => {
  const shader = {
    uniforms: {},
    vertexShader:
      '#include <uv_vertex>\n#include <beginnormal_vertex>\n#include <begin_vertex>\n#include <project_vertex>',
    fragmentShader: '',
  };
  m.onBeforeCompile(shader as never, undefined as never);
  return shader.vertexShader;
};

describe('the creatures shader', () => {
  const u = toonUniforms();
  for (const [name, m] of [
    ['body', creatureBody(u, 'fur', false)],
    ['ink', creatureInk(u, false)],
  ] as const)
    it(`${name}: every directive has a line of its own, and the swung normal is kept`, () => {
      const v = vertexOf(m);
      expect(v).toContain('#define R3D_NORMAL');
      for (const line of v.split('\n'))
        expect(line.trimStart().indexOf('#')).toBeLessThanOrEqual(0);
      expect(v).toContain('objectNormal = r3dSwing(objectNormal);');
      expect(v).not.toContain('objectNormal = R3D_NORMAL;');
    });
});
