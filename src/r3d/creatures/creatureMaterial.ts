/** The launcher's own painted look and Ink line, taught four things of a creature: its limbs swing, its face changes when it is splashed, water tints it, and it can fade. */

import type { Material, MeshBasicMaterial, MeshToonMaterial } from 'three';

import type { Look } from '../paint/paint.data';
import { outlineMaterial, toonMaterial, type ToonUniforms } from '../toon';

/** `aMood`: the swing, 0 or 1 splashed, how solid (0 to 1). `aWet`: what its colour is multiplied by. */
const HEAD = `
  attribute vec3 aPivot;
  attribute vec3 aLimb;
  attribute vec3 aMood;
  attribute vec3 aWet;
  varying float vSolid;
  varying vec3 vWet;
  vec3 r3dSwing(vec3 v) {
    float a = aLimb.y * aMood.x;
    float c = cos(a);
    float s = sin(a);
    if (aLimb.x < 0.5) return vec3(v.x, c * v.y - s * v.z, s * v.y + c * v.z);
    if (aLimb.x < 1.5) return vec3(c * v.x + s * v.z, v.y, c * v.z - s * v.x);
    return vec3(c * v.x - s * v.y, s * v.x + c * v.y, v.z);
  }`;

const MOVE = `
  vSolid = aMood.z;
  vWet = aWet;
  transformed = r3dSwing(transformed - aPivot) + aPivot;
  // The face it is not wearing shrinks to nothing inside its head.
  if (aLimb.z > 0.5 && abs(aLimb.z - 1.0 - aMood.y) > 0.5) transformed = vec3(0.0);`;

function teach<M extends Material>(m: M, flat: boolean): M {
  const before = m.onBeforeCompile.bind(m);
  const key = m.customProgramCacheKey();
  m.onBeforeCompile = (s, gl) => {
    before(s, gl);
    // A small screen keeps the plain two-step toon whatever the launcher wears.
    if (flat) s.uniforms.uPaint = { value: 0 };
    s.vertexShader =
      HEAD +
      s.vertexShader
        .replace(
          '#include <beginnormal_vertex>',
          '#include <beginnormal_vertex>\n  objectNormal = r3dSwing(objectNormal);',
        )
        .replace('#include <begin_vertex>', `#include <begin_vertex>${MOVE}`);
    s.fragmentShader =
      'varying float vSolid;\nvarying vec3 vWet;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n  diffuseColor.rgb *= vWet;\n  diffuseColor.a *= vSolid;',
      );
  };
  m.customProgramCacheKey = () => `${key}-creature`;
  m.transparent = true;
  return m;
}

export const creatureBody = (u: ToonUniforms, look: Look, flat: boolean): MeshToonMaterial =>
  teach(toonMaterial(u, { look }), flat);

export const creatureInk = (u: ToonUniforms, flat: boolean): MeshBasicMaterial =>
  teach(outlineMaterial(u), flat);
