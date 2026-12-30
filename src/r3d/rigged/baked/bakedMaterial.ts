/** The toon body and its Ink line, taught to read their bones from a baked texture: one matrix a vertex, blended between two rows, and between two clips while one fades into the next. */

import type { DataTexture, Material, MeshBasicMaterial, MeshToonMaterial } from 'three';

import { outlineMaterial, toonMaterial, type ToonUniforms } from '../../toon';

/** `aA` and `aB`: the clip's first row, its rows, the place in it (rows) and whether it loops; `aMix`: how much of `aB`, how solid, spare. `aWet`: the colour it is multiplied by. */
const HEAD = `
  uniform sampler2D uBones;
  attribute float aBone;
  attribute vec4 aA;
  attribute vec4 aB;
  attribute vec3 aMix;
  attribute vec3 aWet;
  varying float vSolid;
  varying vec3 vWet;
  mat4 r3dRow(float row, float b) {
    int y = int(row);
    int x = int(b + 0.5) * 4;
    return mat4(texelFetch(uBones, ivec2(x, y), 0), texelFetch(uBones, ivec2(x + 1, y), 0),
                texelFetch(uBones, ivec2(x + 2, y), 0), texelFetch(uBones, ivec2(x + 3, y), 0));
  }
  mat4 r3dClip(vec4 a, float b) {
    float i0 = floor(a.z);
    float f = a.z - i0;
    float i1 = i0 + 1.0;
    if (a.w > 0.5) { i0 = mod(i0, a.y); i1 = mod(i1, a.y); }
    else { i0 = min(i0, a.y - 1.0); i1 = min(i1, a.y - 1.0); }
    return r3dRow(a.x + i0, b) * (1.0 - f) + r3dRow(a.x + i1, b) * f;
  }`;

const MATRIX = `
  mat4 r3dM = r3dClip(aA, aBone);
  if (aMix.x > 0.001) r3dM = r3dM * (1.0 - aMix.x) + r3dClip(aB, aBone) * aMix.x;`;
/** The lit body turns the normal it already has; the line (no lights, no normal of its own) makes one. */
const NORMAL = `${MATRIX}
  objectNormal = mat3(r3dM) * objectNormal;`;
const INK_NORMAL = `${MATRIX}
  vec3 r3dObjN = mat3(r3dM) * normal;`;

const POINT = `
  vSolid = aMix.y;
  vWet = aWet;
  transformed = (r3dM * vec4(transformed, 1.0)).xyz;`;

const COLOUR = `
  diffuseColor.rgb = vWet.x > 4.0 ? mix(diffuseColor.rgb, vec3(1.0), 0.9) : diffuseColor.rgb * vWet;
  diffuseColor.a *= vSolid;`;

function bake<M extends Material>(m: M, bones: DataTexture, ink: boolean): M {
  const before = m.onBeforeCompile.bind(m);
  const key = m.customProgramCacheKey();
  m.onBeforeCompile = (s, gl) => {
    before(s, gl);
    s.uniforms.uBones = { value: bones };
    s.vertexShader =
      HEAD +
      s.vertexShader
        .replace('#define R3D_NORMAL normal', `#define R3D_NORMAL ${ink ? 'r3dObjN' : 'normal'}`)
        .replace(
          '#include <beginnormal_vertex>',
          `#include <beginnormal_vertex>${ink ? '' : NORMAL}`,
        )
        .replace(
          '#include <begin_vertex>',
          `${ink ? INK_NORMAL : ''}\n#include <begin_vertex>${POINT}`,
        );
    s.fragmentShader =
      'varying float vSolid;\nvarying vec3 vWet;\n' +
      s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>${COLOUR}`);
  };
  m.customProgramCacheKey = () => `${key}-baked`;
  m.transparent = true;
  return m;
}

export const bakedBody = (u: ToonUniforms, bones: DataTexture): MeshToonMaterial =>
  bake(toonMaterial(u, { look: 'plain' }), bones, false);

export const bakedInk = (u: ToonUniforms, bones: DataTexture): MeshBasicMaterial =>
  bake(outlineMaterial(u), bones, true);
