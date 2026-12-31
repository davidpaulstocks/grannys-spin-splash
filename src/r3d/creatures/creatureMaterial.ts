/** The launcher's own painted look and Ink line, taught four things of a creature: its limbs swing, its face changes when it is splashed, water tints it, and it can fade. */

import type { Material, MeshBasicMaterial, MeshToonMaterial } from 'three';

import { frontLitOn, type Look } from '../paint/paint.data';
import { polish2On } from '../../polish2/polish2';
import { outlineMaterial, toonMaterial, type ToonUniforms } from '../toon';

/** `aMood`: the swing, which face (`FACES`), how solid (0 to 1). `aWet`: what its colour is multiplied by; under 0, it is cast in gold. */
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
  bool r3dOther = aLimb.z > 4.5 ? abs(aMood.y - 2.0) < 0.5 : abs(aLimb.z - 1.0 - aMood.y) > 0.5;
  if (aLimb.z > 0.5 && r3dOther) transformed = vec3(0.0);`;

/** Gold keeps how light each colour is: bronze in the darks, pale in the whites; the Ink goes to a deep brown. */
const COLOUR = `
  if (vWet.x > 4.0) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), 0.9);
  else if (vWet.x < 0.0) {
    float l = sqrt(dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15)));
    diffuseColor.rgb = l < 0.2 ? vec3(0.13, 0.045, 0.01) : mix(vec3(0.5, 0.2, 0.02), vec3(1.0, 0.72, 0.16), smoothstep(0.15, 0.85, l));
  } else diffuseColor.rgb *= vWet;
  diffuseColor.a *= vSolid;`;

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
      s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>${COLOUR}`);
  };
  m.customProgramCacheKey = () => `${key}-creature`;
  m.transparent = true;
  // Whoever faces the eye is lit there: a face is never smudged by the key's shade (`FRONT_FILL`).
  if (frontLitOn()) m.defines = { ...m.defines, R3D_FRONTLIT: 1 };
  return m;
}

/** `gold`: a thing of gold (the loot), which stays gold whatever colour the place's light is (`paintShader`). */
export const creatureBody = (
  u: ToonUniforms,
  look: Look,
  flat: boolean,
  gold = false,
): MeshToonMaterial => {
  const m = teach(toonMaterial(u, { look }), flat);
  if (gold && polish2On('gold')) m.defines = { ...m.defines, R3D_GOLD: 1 };
  return m;
};

export const creatureInk = (u: ToonUniforms, flat: boolean): MeshBasicMaterial =>
  teach(outlineMaterial(u), flat);
