/**
 * The sky, light and air laid on the Garden stage: beams and a sun glow, mist low on the far lawn, dappled shade near the eye, pollen and petals
 * on the breeze, and the screen's edge. Three draws, all baked and shader-driven (no Graphics, nothing traced per frame). They lie after the stage
 * and before the creatures, so the creatures stay the clearest things; only the vignette (at the very edge) is over them.
 */

import {
  AddEquation,
  BufferAttribute,
  BufferGeometry,
  CustomBlending,
  DataTexture,
  DoubleSide,
  LinearFilter,
  Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  RepeatWrapping,
  ShaderMaterial,
  Vector3,
  Vector4,
  type Scene,
} from 'three';

import { LOW_POWER } from '../../../config';
import { planNow } from '../../quality/tierNow';
import { fogMul } from '../../../phone1/gardenLift';
import { airGain } from '../../../scenes/carnival/farvisible/farVisibleRules';
import { MOTION } from '../../diorama/props.data';
import { seenAt, type Stage } from '../../diorama/dioramaRules';
import { atSeen } from '../../diorama/stageProps';
import { Builder } from '../../diorama/stageBuilder';
import { GARDEN_AIR, type AirSpec } from '../../worlds/airSpec';
import { floaterCounts, noisePixels } from './airRules';
import { gradePlace } from './gradeRules';
import { driftLights, lookProgress } from './lookDrift';
import { v1LookOn } from './lookSwitch';
import { driftTint } from './placeLookRules';
import {
  FLOATER_FRAGMENT,
  FLOATER_VERTEX,
  LIGHT_FRAGMENT,
  LIGHT_VERTEX,
  SCREEN_FRAGMENT,
  SCREEN_VERTEX,
} from './airShaders';

const NOISE_PX = 128;
const ORDER = { light: 0.5, floaters: 0.6, screen: 10 } as const;

const add = (m: ShaderMaterial): ShaderMaterial => {
  m.transparent = true;
  m.depthTest = false;
  m.depthWrite = false;
  m.side = DoubleSide;
  m.blending = CustomBlending;
  m.blendEquation = AddEquation;
  m.blendSrc = OneFactor;
  m.blendDst = OneMinusSrcAlphaFactor;
  return m;
};

/** A small steady pseudo-random list (the same every run). */
function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class AirLayer {
  private readonly _tex: DataTexture;
  private readonly _lightMat: ShaderMaterial;
  private readonly _floatMat: ShaderMaterial;
  private readonly _screenMat: ShaderMaterial;
  private readonly _light: Mesh;
  private readonly _floaters: Mesh;
  private readonly _screen: Mesh;

  constructor(
    private readonly _world: Scene,
    private readonly _air: AirSpec = GARDEN_AIR,
  ) {
    const { SUN, SCREEN } = _air;
    this._tex = new DataTexture(noisePixels(NOISE_PX, 7), NOISE_PX, NOISE_PX);
    this._tex.wrapS = this._tex.wrapT = RepeatWrapping;
    this._tex.magFilter = this._tex.minFilter = LinearFilter;
    this._tex.needsUpdate = true;
    const sun = new Vector3(...SUN.colour);
    this._lightMat = add(
      new ShaderMaterial({
        vertexShader: LIGHT_VERTEX,
        fragmentShader: LIGHT_FRAGMENT,
        uniforms: { uTex: { value: this._tex }, uTime: { value: 0 }, uSun: { value: sun } },
      }),
    );
    this._floatMat = add(
      new ShaderMaterial({
        vertexShader: FLOATER_VERTEX,
        fragmentShader: FLOATER_FRAGMENT,
        uniforms: {
          uTime: { value: 0 },
          uSun: { value: sun },
          uBox: { value: new Vector4(0, 1, 1, 1) },
          uAmp: { value: 6 },
        },
      }),
    );
    this._screenMat = add(
      new ShaderMaterial({
        vertexShader: SCREEN_VERTEX,
        fragmentShader: SCREEN_FRAGMENT,
        uniforms: {
          uShade: { value: new Vector3(...SCREEN.shade) },
          uWarm: { value: new Vector3(...SCREEN.warm) },
          uCool: { value: new Vector3(0.1, 0.16, 0.3) },
          uAmount: { value: new Vector4(SCREEN.edge * fogMul(gradePlace()), SCREEN.warmAmount, SCREEN.coolAmount, 0) },
          uTime: { value: 0 },
        },
      }),
    );
    const tri = new BufferGeometry();
    tri.setAttribute(
      'position',
      new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3),
    );
    this._light = new Mesh(new BufferGeometry(), this._lightMat);
    this._floaters = new Mesh(new BufferGeometry(), this._floatMat);
    this._screen = new Mesh(tri, this._screenMat);
    this._light.renderOrder = ORDER.light;
    this._floaters.renderOrder = ORDER.floaters;
    this._screen.renderOrder = ORDER.screen;
    for (const m of [this._light, this._floaters, this._screen]) {
      m.frustumCulled = false;
      this._world.add(m);
    }
  }

  /** Lays the air out for this view; `sharp` false (a weaker picture) gets fewer of everything. */
  build(s: Stage, sharp: boolean): void {
    const weak = LOW_POWER || !sharp;
    this._light.geometry.dispose();
    this._light.geometry = this._lightGeometry(s, weak);
    this._floaters.geometry.dispose();
    this._floaters.geometry = this._floaterGeometry(weak);
    const u = this._floatMat.uniforms;
    (u.uBox?.value as Vector4).set(s.floorY, s.height * 0.9, (s.width / 2) * 1.1, s.d);
    if (u.uAmp) u.uAmp.value = MOTION.windShare * s.height;
    (this._screenMat.uniforms.uAmount?.value as Vector4).w = weak ? 0 : this._air.SCREEN.grain;
  }

  private _lightGeometry(s: Stage, weak: boolean): BufferGeometry {
    const { SUN, MIST, DAPPLE } = this._air;
    const b = new Builder();
    const gain = airGain();
    // The sun's glow, up in the sky on the left.
    {
      const g = SUN.glow;
      const k = seenAt(g.z);
      const cx = (g.x * s.width) / 2 / k;
      const cy = atSeen(s, g.y * 2, g.z);
      const r = (g.size * s.height) / 2 / k;
      const q = (x: number, y: number): number =>
        b.point([cx + x * r, cy + y * r, g.z * s.d], x, y, SUN.colour, g.alpha, 1, 0);
      b.quad(q(-1, 1), q(1, 1), q(1, -1), q(-1, -1));
    }
    // The beams: from beyond the top, leaning right and down onto the lawn.
    for (const [i, beam] of SUN.beams.entries()) {
      const k = seenAt(beam.z);
      const top = s.eyeY + (s.height * SUN.topShare - s.eyeY) / k;
      const half = (beam.w * s.width) / 2 / k;
      const cx = (beam.x * s.width) / 2 / k;
      const lean = (top - s.floorY) * beam.lean;
      const p = (x: number, y: number, u: number, v: number): number =>
        b.point(
          [x, y, beam.z * s.d],
          u,
          v,
          SUN.colour,
          SUN.alpha * beam.a * gain.beam,
          0,
          0,
          0,
          i * 1.9,
        );
      b.quad(
        p(cx - half * 0.55, top, -1, 1),
        p(cx + half * 0.55, top, 1, 1),
        p(cx + lean + half * 1.7, s.floorY, 1, 0),
        p(cx + lean - half * 1.7, s.floorY, -1, 0),
      );
    }
    // Mist low on the far lawn.
    for (const [i, c] of MIST.cards.entries()) {
      const k = seenAt(c.z);
      const w = (s.width / 2 / k) * 1.4;
      const hh = (c.h * s.height) / k;
      const z = c.z * s.d;
      const p = (x: number, y: number, v: number, x01: number): number =>
        b.point(
          [x, y, z],
          x / (s.width * 2.4),
          v,
          MIST.colour,
          c.a * gain.mist * fogMul(gradePlace()),
          2,
          x01,
          c.speed,
          i * 0.37,
        );
      b.quad(
        p(-w, s.floorY + hh, 1, 0),
        p(w, s.floorY + hh, 1, 1),
        p(w, s.floorY - hh * 0.15, 0, 1),
        p(-w, s.floorY - hh * 0.15, 0, 0),
      );
    }
    // Dappled shade on the lawn near the eye, kept off the middle.
    if (!weak && DAPPLE) {
      const z0 = DAPPLE.zFrom * s.d;
      const z1 = DAPPLE.zTo * s.d;
      const h0 = (s.width / 2 / seenAt(DAPPLE.zFrom)) * 1.1;
      const h1 = (s.width / 2 / seenAt(DAPPLE.zTo)) * 1.1;
      const y = s.floorY + 1;
      const p = (x: number, z: number, near: number, xn: number): number =>
        b.point(
          [x, y, z],
          x / DAPPLE.scale + 0.2,
          z / DAPPLE.scale,
          DAPPLE.shade,
          DAPPLE.alpha * fogMul(gradePlace()),
          3,
          xn,
          near,
          DAPPLE.clear,
        );
      b.quad(p(-h0, z0, 0, -1), p(h0, z0, 0, 1), p(h1, z1, 1, 1), p(-h1, z1, 1, -1));
    }
    return b.done();
  }

  private _floaterGeometry(weak: boolean): BufferGeometry {
    const { FLOATERS } = this._air;
    const n = floaterCounts(weak, FLOATERS);
    const rnd = seeded(23);
    const b = new Builder();
    const quad = (kind: number, size: number, rgb: readonly number[], a: number): void => {
      const seed = rnd();
      const p = (u: number, v: number): number =>
        b.point([0, 0, 0], u, v, rgb, a, kind, seed, size);
      b.quad(p(-1, -1), p(1, -1), p(1, 1), p(-1, 1));
    };
    const [m0 = 3, m1 = 8] = FLOATERS.motes.size;
    for (let i = 0; i < n.motes; i++) quad(0, m0 + rnd() * (m1 - m0), FLOATERS.moteColour, 0.9);
    const [p0 = 13, p1 = 21] = FLOATERS.petals.size;
    for (let i = 0; i < n.petals; i++)
      quad(
        1,
        p0 + rnd() * (p1 - p0),
        FLOATERS.petalColours[i % FLOATERS.petalColours.length] ?? [1, 0.8, 0.8],
        0.92,
      );
    return b.done();
  }

  /** The air's own clock (the stage's age, s). */
  step(timeS: number): void {
    const on = planNow().air;
    for (const m of [this._light, this._floaters, this._screen]) m.visible = on;
    if (!on) return;
    if (v1LookOn()) driftLights(driftTint(gradePlace(), lookProgress()));
    for (const m of [this._lightMat, this._floatMat, this._screenMat]) {
      const t = m.uniforms.uTime;
      if (t) t.value = timeS;
    }
  }

  destroy(): void {
    for (const m of [this._light, this._floaters, this._screen]) {
      this._world.remove(m);
      m.geometry.dispose();
    }
    for (const m of [this._lightMat, this._floatMat, this._screenMat]) m.dispose();
    this._tex.dispose();
  }
}
