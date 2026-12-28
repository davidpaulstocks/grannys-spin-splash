/** The painted look for true 3D things: a two-step toon ramp with a rim of light, and an Ink outline made by a swollen back face. No PBR, no shadow maps, no passes. */

import {
  BackSide,
  Color,
  MeshBasicMaterial,
  MeshToonMaterial,
  Vector2,
  type Material,
  type Texture,
} from 'three';

import { COLOUR } from '../utils/colour';
import { TOON } from './r3d.data';

/** What a material's shader is told each frame. */
export interface ToonUniforms {
  /** How far the fork's arms are drawn in, and back toward the eye (own units). */
  readonly flex: { value: number };
  readonly bend: { value: number };
  /** How far the outline stands off, as a share of the half view each way (see `inkShare`). */
  readonly ink: { value: Vector2 };
}

export function toonUniforms(): ToonUniforms {
  return { flex: { value: 0 }, bend: { value: 0 }, ink: { value: new Vector2() } };
}

/** An outline `px` logical px wide, as the shader wants it. */
export function inkShare(
  u: ToonUniforms,
  px: number,
  view: { readonly width: number; readonly height: number },
): void {
  u.ink.value.set((2 * px) / view.width, (2 * px) / view.height);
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
    * r3dStep(${TOON.rimFrom.toFixed(2)}, r3dRim) * r3dStep(0.15, normal.y);`;

const L = TOON.light;
const GLOSS_CHUNK = `
  vec3 r3dHalf = normalize(normalize(vec3(${L.x.toFixed(2)}, ${L.y.toFixed(2)}, ${L.z.toFixed(2)})) + normalize(vViewPosition));
  float r3dShine = dot(normal, r3dHalf);`;

/** A balloon's wet highlight is white; wood's sheen is a lighter streak of its own colour. */
const SHINE = {
  wet: `\n  outgoingLight += ${TOON.glossGain.toFixed(2)} * r3dStep(${TOON.glossFrom.toFixed(2)}, r3dShine);`,
  sheen: `\n  outgoingLight += diffuseColor.rgb * ${TOON.sheenGain.toFixed(2)} * r3dStep(${TOON.sheenFrom.toFixed(3)}, r3dShine);`,
} as const;

/** The two steps, in place of three.js's own ramp: the edge between them is one pixel soft, so it is never a staircase. */
const RAMP_CHUNK = `
  float r3dStep(float at, float x) {
    float w = max(fwidth(x), 1e-4);
    return smoothstep(at - w, at + w, x);
  }
  vec3 getGradientIrradiance(vec3 normal, vec3 lightDirection) {
    float lit = r3dStep(${TOON.edge.toFixed(2)}, dot(normal, lightDirection));
    return mix(vec3(${TOON.shade.map((n) => n.toFixed(2)).join(', ')}), vec3(1.0), lit);
  }`;

/** The outline stands off in screen pixels: the point slides along its normal as seen, by the same width near or far. */
const INK_CHUNK = `
  vec3 r3dN = normal;
  #ifdef USE_INSTANCING
    mat3 r3dI = mat3(instanceMatrix);
    r3dN = r3dI * (r3dN / vec3(dot(r3dI[0], r3dI[0]), dot(r3dI[1], r3dI[1]), dot(r3dI[2], r3dI[2])));
  #endif
  vec3 r3dOut = normalize(normalMatrix * r3dN);
  gl_Position.xy += r3dOut.xy * uInk * gl_Position.w;`;

function patch(
  m: Material,
  u: ToonUniforms,
  o: { flex: boolean; lit: boolean; ink: boolean; shine?: keyof typeof SHINE },
) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uFlex = u.flex;
    s.uniforms.uBend = u.bend;
    s.uniforms.uInk = u.ink;
    s.vertexShader =
      'uniform float uFlex;\nuniform float uBend;\nuniform vec2 uInk;\n' +
      s.vertexShader
        .replace('#include <begin_vertex>', `#include <begin_vertex>${o.flex ? FLEX_CHUNK : ''}`)
        .replace('#include <project_vertex>', `#include <project_vertex>${o.ink ? INK_CHUNK : ''}`);
    if (o.lit)
      s.fragmentShader = s.fragmentShader
        .replace('#include <gradientmap_pars_fragment>', RAMP_CHUNK)
        .replace(
          '#include <opaque_fragment>',
          `${RIM_CHUNK}${o.shine ? GLOSS_CHUNK + SHINE[o.shine] : ''}\n#include <opaque_fragment>`,
        );
  };
  m.customProgramCacheKey = () => `r3d-${o.flex}-${o.lit}-${o.ink}-${o.shine}`;
}

/** A toon-shaded material: `colour`, a painting laid on the shape (`map`), or the shape's own point colours when neither is given. */
export function toonMaterial(
  u: ToonUniforms,
  o: { colour?: number; map?: Texture; flex?: boolean; shine?: keyof typeof SHINE } = {},
): MeshToonMaterial {
  const m = new MeshToonMaterial({
    vertexColors: o.colour === undefined && !o.map,
    color: new Color(o.colour ?? 0xffffff),
    ...(o.map ? { map: o.map } : {}),
  });
  patch(m, u, { flex: !!o.flex, lit: true, ink: false, ...(o.shine ? { shine: o.shine } : {}) });
  return m;
}

/** The outline: the same shape's back faces in Ink, standing off by the uniform's width (`ink: false`: the shape is already swollen). */
export function outlineMaterial(
  u: ToonUniforms,
  o: { flex?: boolean; ink?: boolean } = {},
): MeshBasicMaterial {
  const m = new MeshBasicMaterial({ color: new Color(COLOUR.ink), side: BackSide });
  patch(m, u, { flex: !!o.flex, lit: false, ink: o.ink ?? true });
  return m;
}
