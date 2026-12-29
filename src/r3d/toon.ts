/** The look of true 3D things: painted washes (`paint/`), or a flat two-step toon ramp where the paint is off, and an Ink outline made by a swollen back face. No PBR, no shadow maps, no passes. */

import {
  BackSide,
  Color,
  Matrix4,
  MeshBasicMaterial,
  MeshToonMaterial,
  Vector2,
  type Material,
  type Texture,
} from 'three';

import { COLOUR } from '../utils/colour';
import { MOST_PARTS } from './launcher/moves.data';
import { FRONT_FILL, type Look } from './paint/paint.data';
import {
  INK_FRAGMENT,
  INK_FRAGMENT_HEAD,
  INK_VERTEX_HEAD,
  INK_WIDTH,
  PAINT_FRAGMENT_HEAD,
  PAINT_VERTEX,
  PAINT_VERTEX_HEAD,
  paintFragment,
} from './paint/paintShader';
import { mixPaint, paintUniforms } from './paint/paintUniforms';
import { TOON } from './r3d.data';

/** What a material's shader is told each frame. */
export interface ToonUniforms {
  /** How far the fork's arms are drawn in, and back toward the eye (own units). */
  readonly flex: { value: number };
  readonly bend: { value: number };
  /** How far the outline stands off, as a share of the half view each way (see `inkShare`). */
  readonly ink: { value: Vector2 };
  /** Where a launcher's working parts stand (`launcher/moves.ts`); the first is the still body. */
  readonly moves: { value: Matrix4[] };
}

export function toonUniforms(): ToonUniforms {
  return {
    flex: { value: 0 },
    bend: { value: 0 },
    ink: { value: new Vector2() },
    moves: { value: Array.from({ length: MOST_PARTS + 1 }, () => new Matrix4()) },
  };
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

/** Each vertex says which working part it belongs to; that part's matrix carries it. */
const MOVES_HEAD = `
  uniform mat4 uMoves[${MOST_PARTS + 1}];
  attribute float aMove;`;
const MOVES_NORMAL = `
  mat3 r3dMove = mat3(uMoves[int(aMove + 0.5)]);
  vec3 r3dOwnN = r3dMove * normal;`;
const MOVES_POINT = `
  transformed = (uMoves[int(aMove + 0.5)] * vec4(transformed, 1.0)).xyz;`;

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
  sheen: `\n  outgoingLight += uSheen * diffuseColor.rgb * ${TOON.sheenGain.toFixed(2)} * r3dStep(${TOON.sheenFrom.toFixed(3)}, r3dShine);`,
} as const;

/** The two steps, in place of three.js's own ramp: the edge between them is one pixel soft, so it is never a staircase. */
const RAMP_CHUNK = `
  float r3dStep(float at, float x) {
    float w = max(fwidth(x), 1e-4);
    return smoothstep(at - w, at + w, x);
  }
  vec3 getGradientIrradiance(vec3 normal, vec3 lightDirection) {
    float d = dot(normal, lightDirection);
    #ifdef R3D_FRONTLIT
    d = max(d, ${FRONT_FILL.lit.toFixed(2)} * smoothstep(${FRONT_FILL.from.toFixed(2)}, ${FRONT_FILL.to.toFixed(2)}, normal.z));
    #endif
    float lit = r3dStep(${TOON.edge.toFixed(2)}, d);
    return mix(vec3(${TOON.shade.map((n) => n.toFixed(2)).join(', ')}), vec3(1.0), lit);
  }`;

/** The outline stands off in screen pixels: the point slides along its normal as seen, by the same width near or far. */
const INK_CHUNK = `
  vec3 r3dN = R3D_NORMAL;
  #ifdef USE_INSTANCING
    mat3 r3dI = mat3(instanceMatrix);
    r3dN = r3dI * (r3dN / vec3(dot(r3dI[0], r3dI[0]), dot(r3dI[1], r3dI[1]), dot(r3dI[2], r3dI[2])));
  #endif
  vec3 r3dOut = normalize(normalMatrix * r3dN);
${INK_WIDTH}`;

/** A shape swollen already still says how its edge is lit. */
const INK_EVEN = `
  vInkLit = smoothstep(-0.5, 0.8, dot(normalize(normalMatrix * normal), uKey));`;

function patch(
  m: Material,
  u: ToonUniforms,
  o: {
    flex: boolean;
    moves: boolean;
    lit: boolean;
    ink: boolean;
    look: Look;
    shine?: keyof typeof SHINE;
  },
) {
  mixPaint();
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, paintUniforms);
    // Wood and plain share one program: a new launcher in the hands waits for no shader.
    s.uniforms.uSheen = { value: o.shine === 'sheen' ? 1 : 0 };
    s.uniforms.uFlex = u.flex;
    s.uniforms.uBend = u.bend;
    s.uniforms.uInk = u.ink;
    s.uniforms.uMoves = u.moves;
    // The first line break: a caller may put its own lines in front (creatureMaterial), and a #define needs its own.
    s.vertexShader =
      `\n#define R3D_NORMAL ${o.moves ? 'r3dOwnN' : 'normal'}\n${o.moves ? MOVES_HEAD : ''}\nuniform float uFlex;\nuniform float uBend;\nuniform vec2 uInk;\n${o.lit ? PAINT_VERTEX_HEAD : INK_VERTEX_HEAD}\n` +
      s.vertexShader
        .replace('#include <uv_vertex>', `#include <uv_vertex>${o.moves ? MOVES_NORMAL : ''}`)
        .replace(
          '#include <beginnormal_vertex>',
          `#include <beginnormal_vertex>${o.moves ? '\nobjectNormal = R3D_NORMAL;' : ''}`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>${o.moves ? MOVES_POINT : ''}${o.flex ? FLEX_CHUNK : ''}${o.lit ? PAINT_VERTEX : ''}`,
        )
        .replace(
          '#include <project_vertex>',
          `#include <project_vertex>${o.lit ? '' : o.ink ? INK_CHUNK : INK_EVEN}`,
        );
    const paint = o.lit
      ? `${RIM_CHUNK}${GLOSS_CHUNK}${SHINE[o.shine === 'wet' ? 'wet' : 'sheen']}${paintFragment(o.look)}`
      : INK_FRAGMENT;
    s.fragmentShader =
      `${o.lit ? '' : INK_FRAGMENT_HEAD}\n` +
      s.fragmentShader
        .replace(
          '#include <gradientmap_pars_fragment>',
          `uniform float uSheen;${RAMP_CHUNK}${PAINT_FRAGMENT_HEAD}`,
        )
        .replace('#include <opaque_fragment>', `${paint}\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () =>
    `r3d-${o.flex}-${o.moves}-${o.lit}-${o.ink}-${o.look}-${o.shine === 'wet'}`;
}

/** A toon-shaded material: `colour`, a painting laid on the shape (`map`), or the shape's own point colours when neither is given; `look` is what a shape that does not say is made of. */
export function toonMaterial(
  u: ToonUniforms,
  o: {
    colour?: number;
    map?: Texture;
    flex?: boolean;
    moves?: boolean;
    shine?: keyof typeof SHINE;
    look?: Look;
  } = {},
): MeshToonMaterial {
  const m = new MeshToonMaterial({
    vertexColors: o.colour === undefined && !o.map,
    color: new Color(o.colour ?? 0xffffff),
    ...(o.map ? { map: o.map } : {}),
  });
  patch(m, u, {
    flex: !!o.flex,
    moves: !!o.moves,
    lit: true,
    ink: false,
    look: o.look ?? (o.shine === 'wet' ? 'wet' : 'plain'),
    ...(o.shine ? { shine: o.shine } : {}),
  });
  return m;
}

/** The outline: the same shape's back faces in Ink, standing off by the uniform's width (`ink: false`: the shape is already swollen). */
export function outlineMaterial(
  u: ToonUniforms,
  o: { flex?: boolean; moves?: boolean; ink?: boolean } = {},
): MeshBasicMaterial {
  const m = new MeshBasicMaterial({ color: new Color(COLOUR.ink), side: BackSide });
  patch(m, u, { flex: !!o.flex, moves: !!o.moves, lit: false, ink: o.ink ?? true, look: 'plain' });
  return m;
}
