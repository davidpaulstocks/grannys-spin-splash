/** The painted look for true 3D things: a two-step toon ramp with a rim of light, and an Ink outline made by a swollen back face. No PBR, no shadow maps, no passes. */

import {
  BackSide,
  Color,
  DataTexture,
  DoubleSide,
  MeshBasicMaterial,
  MeshToonMaterial,
  NearestFilter,
  RedFormat,
  type Material,
} from 'three';

import { COLOUR } from '../utils/colour';
import { TOON } from './r3d.data';

/** What a material's shader is told each frame. */
export interface ToonUniforms {
  /** How far the fork's arms are drawn in, and back toward the eye (own units). */
  readonly flex: { value: number };
  readonly bend: { value: number };
  /** How far the outline stands off the shape (own units). */
  readonly swell: { value: number };
}

export function toonUniforms(): ToonUniforms {
  return { flex: { value: 0 }, bend: { value: 0 }, swell: { value: 0 } };
}

/** Where up the launcher its arms start and stop bending (shared with `launcherPose.forkTip`). */
export const FLEX_FROM = 0.62;
export const FLEX_TO = 1.05;

const FLEX_CHUNK = `
  float r3dArm = smoothstep(${FLEX_FROM.toFixed(2)}, ${FLEX_TO.toFixed(2)}, position.y);
  transformed.x *= 1.0 - uFlex * r3dArm;
  transformed.z += uBend * r3dArm * r3dArm;`;

const RIM_CHUNK = `
  float r3dRim = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
  outgoingLight += diffuseColor.rgb * ${TOON.rimGain.toFixed(2)}
    * step(${TOON.rimFrom.toFixed(2)}, r3dRim) * step(0.15, normal.y);`;

const L = TOON.light;
const GLOSS_CHUNK = `
  vec3 r3dHalf = normalize(normalize(vec3(${L.x.toFixed(2)}, ${L.y.toFixed(2)}, ${L.z.toFixed(2)})) + normalize(vViewPosition));
  outgoingLight += ${TOON.glossGain.toFixed(2)} * step(${TOON.glossFrom.toFixed(2)}, dot(normal, r3dHalf));`;

let ramp: DataTexture | null = null;

/** The ramp: a row of dark steps then lit ones, never blended. */
function twoStep(): DataTexture {
  if (ramp) return ramp;
  const from = TOON.steps - TOON.litSteps;
  const px = Uint8Array.from({ length: TOON.steps }, (_, i) =>
    Math.round(255 * (i < from ? TOON.shade : 1)),
  );
  ramp = new DataTexture(px, TOON.steps, 1, RedFormat);
  ramp.minFilter = ramp.magFilter = NearestFilter;
  ramp.needsUpdate = true;
  return ramp;
}

function patch(
  m: Material,
  u: ToonUniforms,
  o: { flex: boolean; rim: boolean; swell: boolean; gloss?: boolean },
) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uFlex = u.flex;
    s.uniforms.uBend = u.bend;
    s.uniforms.uSwell = u.swell;
    const body =
      (o.swell ? '\n  transformed += normalize(normal) * uSwell;' : '') +
      (o.flex ? FLEX_CHUNK : '');
    s.vertexShader =
      'uniform float uFlex;\nuniform float uBend;\nuniform float uSwell;\n' +
      s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>${body}`);
    if (o.rim)
      s.fragmentShader = s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `${RIM_CHUNK}${o.gloss ? GLOSS_CHUNK : ''}\n#include <opaque_fragment>`,
      );
  };
  m.customProgramCacheKey = () => `r3d-${o.flex}-${o.rim}-${o.swell}-${!!o.gloss}`;
}

/** A toon-shaded material: `colour`, or the shape's own vertex colours when none is given. */
export function toonMaterial(
  u: ToonUniforms,
  o: { colour?: number; flex?: boolean; open?: boolean; gloss?: boolean } = {},
): MeshToonMaterial {
  const m = new MeshToonMaterial({
    gradientMap: twoStep(),
    vertexColors: o.colour === undefined,
    color: new Color(o.colour ?? 0xffffff),
    ...(o.open ? { side: DoubleSide } : {}),
  });
  patch(m, u, { flex: !!o.flex, rim: true, swell: false, gloss: !!o.gloss });
  return m;
}

/** The outline: the same shape's back faces, swollen along its normals, in Ink. */
export function outlineMaterial(
  u: ToonUniforms,
  o: { flex?: boolean; swell?: boolean } = {},
): MeshBasicMaterial {
  const m = new MeshBasicMaterial({ color: new Color(COLOUR.ink), side: BackSide });
  patch(m, u, { flex: !!o.flex, rim: false, swell: o.swell ?? true });
  return m;
}
