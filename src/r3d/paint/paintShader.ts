/** The painted look's shader text. Colour is mixed in the painter's numbers (the square root of light, near enough), then handed back as light. */

import {
  EDGE,
  FRONT_FILL,
  GOLD_LIGHT,
  INK_LINE,
  LOOKS,
  MARKS,
  RAMP,
  SHINE_AT,
  STROKE,
  TURN_AWAY,
  type Look,
} from './paint.data';
import { RAMP_ROWS } from './brush';

const f = (n: number): string => n.toFixed(4);
const rgb = (hex: number): string =>
  `vec3(${f(((hex >> 16) & 255) / 255)}, ${f(((hex >> 8) & 255) / 255)}, ${f((hex & 255) / 255)})`;
const is = (look: Look): string => `look == ${LOOKS[look]}`;

/** `aStroke`: the way round a swept shape (cosine, sine), how far along it (0 to 1), and its look. */
export const PAINT_VERTEX_HEAD = `
  attribute vec4 aStroke;
  varying vec4 vStroke;
  varying vec3 vOwn;
  varying vec3 vOwnN;`;

export const PAINT_VERTEX = `
  vStroke = aStroke;
  vOwn = position;
  vOwnN = normal;`;

const SHINES = (Object.keys(SHINE_AT) as (keyof typeof SHINE_AT)[])
  .map((k) => {
    const s = SHINE_AT[k];
    return `if (${is(k)}) return ${f(s.gain)} * smoothstep(${f(s.from - s.soft)}, ${f(s.from + s.soft)}, x);`;
  })
  .join('\n    ');

export const PAINT_FRAGMENT_HEAD = `
  uniform float uPaint;
  uniform float uTime;
  uniform sampler2D uRamp;
  uniform sampler2D uBrush;
  uniform vec3 uKey;
  uniform vec3 uKeyColour;
  uniform vec3 uFill;
  uniform vec3 uRim;
  uniform vec3 uGround;
  uniform vec3 uFog;
  uniform float uFogShare;
  uniform vec3 uInkDeep;
  varying vec4 vStroke;
  varying vec3 vOwn;
  varying vec3 vOwnN;

  /** The place's light as a thing of gold takes it. */
  vec3 r3dLight(vec3 light) {
    #ifdef R3D_GOLD
    float tint = smoothstep(${f(GOLD_LIGHT.from)}, ${f(GOLD_LIGHT.to)}, light.b - light.g);
    float luma = dot(light, vec3(0.3, 0.59, 0.11));
    return mix(light, ${rgb(GOLD_LIGHT.warm)} * max(luma, ${f(GOLD_LIGHT.least)}), tint);
    #else
    return light;
    #endif
  }

  float r3dShineOf(int look, float x) {
    ${SHINES}
    return 0.0;
  }
  /** A drawn line: 1 on it, gone \`w\` away, never thinner than a pixel. */
  float r3dLine(float x, float w) {
    float s = fwidth(x);
    return 1.0 - smoothstep(w, w + s * 1.5 + w * 0.6, abs(x));
  }
  float r3dSpan(float a, float b, float soft, float x) {
    return smoothstep(a, a + soft, x) * (1.0 - smoothstep(b - soft, b, x));
  }`;

/** The marks each thing wears: the drawn lines go to \`line\`, the rest straight on the colour. */
const MARKED = `
    if (${is('wood')}) {
      float g = turn * ${f(MARKS.grainLines)} * 2.0 + (wash.a - 0.5) * 2.6 + sin(along * 21.0) * 0.12;
      float cell = fract(g) - 0.5;
      float keep = smoothstep(0.3, 0.62, texture2D(uBrush, vec2(along * 2.3, floor(g) * 0.37)).r);
      c *= 1.0 - ${f(MARKS.grain)} * keep * r3dLine(cell, 0.045);
      c *= 1.0 + 0.2 * (texture2D(uBrush, vec2(along * 1.4, turn * 3.0)).g - 0.5);
    } else if (${is('glove')}) {
      float dart = min(min(abs(angle), abs(angle - 0.62)), abs(angle + 0.62));
      line = r3dLine(dart, 0.035 * r3dSpan(0.5, 0.92, 0.2, along) + 0.001) * r3dSpan(0.5, 0.92, 0.06, along);
      float hem = r3dLine(along - 0.2, 0.008) * step(0.42, fract(turn * ${f(MARKS.stitches)}));
      line = max(line, 0.75 * hem);
    } else if (${is('finger')}) {
      // Creases that start at the outline and thin away inward.
      float joint = min(abs(along - 0.6), min(abs(along - 0.64), abs(along - 0.82)));
      float rimward = smoothstep(0.22, 0.7, 1.0 - dot(N, V)) * step(0.0, N.y);
      line = 0.9 * r3dLine(joint, 0.012 * rimward) * smoothstep(0.02, 0.2, rimward);
    } else if (${is('sleeve')}) {
      vec2 grid = vec2(turn * 6.0, along * 5.2);
      grid.x += 0.5 * mod(floor(grid.y), 2.0);
      vec2 id = floor(grid);
      vec2 p = fract(grid) - 0.5 + 0.16 * vec2(sin(id.x * 7.1 + id.y * 3.7), cos(id.x * 4.3 + id.y * 9.1));
      float far = length(p);
      float petals = 0.2 + 0.075 * cos(atan(p.y, p.x) * 5.0 + id.x * 2.0);
      float soft = fwidth(far) + 0.02;
      vec3 bloom = mod(id.x + id.y, 2.0) < 0.5 ? ${rgb(MARKS.petal)} : ${rgb(MARKS.petalAlt)};
      c = mix(c, bloom * (0.92 + 0.16 * wash.r), 0.85 * (1.0 - smoothstep(petals - soft, petals + soft, far)));
      c = mix(c, ${rgb(MARKS.heart)}, 0.9 * (1.0 - smoothstep(0.07 - soft, 0.07 + soft, far)));
    } else if (${is('straw')}) {
      // Burlap: a fine weave of the brush's own grain, never a hard pattern.
      c *= 0.93 + 0.14 * texture2D(uBrush, vOwn.xy * 6.0 + vOwn.z * 2.0).b;
    } else if (${is('fur')}) {
      c *= 0.94 + 0.12 * wash.g;
    } else if (${is('leather')}) {
      c *= 0.95 + 0.1 * wash.b;
      line = 0.7 * r3dLine(vOwn.y + 0.34, 0.016) * step(0.45, fract(atan(vOwn.x, vOwn.z) * ${f(MARKS.stitches / 3)}));
    }`;

/** \`outgoingLight\` painted over, when the paint is on. \`home\` is the look of a shape that says none. */
export function paintFragment(home: Look): string {
  const small = home === 'wet';
  return `
  if (uPaint > 0.5) {
    int look = vStroke.w < 1.5 ? ${LOOKS[home]} : int(vStroke.w + 0.5);
    vec3 N = normalize(normal);
    vec3 V = normalize(vViewPosition);
    float angle = atan(vStroke.y, vStroke.x + 1e-5);
    float turn = angle / 6.2831853 + 0.5;
    float along = vStroke.z;

    // The brush, laid on from three sides in the shape's own space, so it stays on the shape.
    vec3 w = vOwnN * vOwnN;
    w /= w.x + w.y + w.z + 1e-4;
    vec3 o = vOwn * ${f(small ? STROKE.tileShot : STROKE.tile)};
    vec4 wash = texture2D(uBrush, o.zy) * w.x + texture2D(uBrush, o.xz) * w.y + texture2D(uBrush, o.yx) * w.z;
    vec4 tooth = texture2D(uBrush, gl_FragCoord.xy / ${f(STROKE.paperPx)});

    vec3 c = sqrt(max(diffuseColor.rgb, 0.0));
    if (${is('sleeve')}) c = ${rgb(MARKS.sleeveBase)};
    if (${is('bangle')}) c = ${rgb(MARKS.gold)};
    float line = 0.0;
    ${MARKED}

    float push = ${f(STROKE.edgeWash)} * (wash.r - 0.5) + ${f(STROKE.edgeStroke)} * (wash.g - 0.5);
    float lit = dot(N, uKey);
    #ifdef R3D_FRONTLIT
    lit = max(lit, ${f(FRONT_FILL.lit)} * smoothstep(${f(FRONT_FILL.from)}, ${f(FRONT_FILL.to)}, N.z));
    #endif
    bool pale = ${is('glove')} || ${is('finger')} || ${is('fur')};
    if (pale) push *= 0.55;
    float shade = clamp(0.5 + 0.5 * lit + 0.5 * push - (pale ? ${f(TURN_AWAY)} : 0.0), 0.01, 0.99);
    vec3 ramp = texture2D(uRamp, vec2(shade, (float(look) + 0.5) / ${f(RAMP_ROWS)})).rgb * ${f(RAMP.top)};
    c *= ramp * mix(r3dLight(uFill), r3dLight(uKeyColour), smoothstep(0.35, 0.7, shade));
    float even = pale || ${is('wet')} ? ${f(STROKE.smooth)} : (${is('plain')} || ${is('straw')} ? 0.6 : 1.0);
    c *= 1.0 + even * (${f(STROKE.mottle)} * (wash.a - 0.5) + ${f(STROKE.streak)} * (wash.g - 0.5));

    c = max(mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, ${f(STROKE.rich)}), 0.0);

    float edge = 1.0 - clamp(dot(N, V), 0.0, 1.0);
    // The ground throws its colour up into the shadow, and the pigment pools at the far edge.
    c = mix(c, c * r3dLight(uGround) * 1.45, ${f(EDGE.bounce)} * smoothstep(0.1, 0.9, -N.y) );
    c *= 1.0 - ${f(EDGE.pool)} * smoothstep(0.45, 1.0, edge) * (1.0 - smoothstep(0.3, 0.6, shade));
    c = mix(c, c * 0.45 + r3dLight(uRim) * 0.6, ${f(EDGE.rimGain)} * smoothstep(${f(EDGE.rimFrom)}, 0.9, edge + 0.25 * push) * smoothstep(0.1, 0.6, lit));
    ${
      small
        ? `// Light goes through a full balloon and comes out on its far side.
    c += c * ${f(MARKS.glow)} * smoothstep(0.1, 0.85, dot(N, normalize(vec3(-uKey.xy, 0.55)))) * (1.0 - 0.6 * edge);`
        : ''
    }
    float shine = dot(N, normalize(uKey + V)) + 0.05 * (wash.g - 0.5);
    float gloss = r3dShineOf(look, shine);
    if (${is('bangle')}) {
      float beat = 0.5 + 0.5 * sin(uTime * 6.2831853 / ${f(MARKS.glintMs)});
      gloss *= 0.55 + 0.75 * beat * beat * beat * beat;
    }
    c = mix(c, r3dLight(uKeyColour), gloss);
    c = mix(c, mix(uInkDeep, c, 0.18), ${f(MARKS.line)} * line * (0.7 + 0.5 * wash.r));
    c = mix(c, r3dLight(uFog), uFogShare);
    c *= 1.0 + ${f(STROKE.paper)} * (tooth.b - 0.5) * 2.0;
    c = clamp(c, 0.0, 1.0);
    outgoingLight = c * c;
  }`;
}

/** How wide the ink is here: thin where the light falls, thick in the shade, and never quite even. */
export const INK_VERTEX_HEAD = `
  uniform float uPaint;
  uniform vec3 uKey;
  varying float vInkLit;`;

export const INK_WIDTH = `
  vInkLit = smoothstep(-0.5, 0.8, dot(r3dOut, uKey));
  float r3dWide = mix(${f(INK_LINE.shade)}, ${f(INK_LINE.lit)}, vInkLit)
    + ${f(INK_LINE.wobble)} * sin(position.x * ${f(INK_LINE.often)} + position.y * ${f(INK_LINE.often * 0.73)} + position.z * 9.0);
  gl_Position.xy += r3dOut.xy * uInk * gl_Position.w * mix(1.0, r3dWide, uPaint);`;

export const INK_FRAGMENT_HEAD = `
  uniform float uPaint;
  uniform vec3 uInkLit;
  uniform vec3 uInkDeep;
  varying float vInkLit;`;

export const INK_FRAGMENT = `
  if (uPaint > 0.5) {
    vec3 r3dInk = mix(uInkDeep, uInkLit, vInkLit);
    outgoingLight = r3dInk * r3dInk;
  }`;
