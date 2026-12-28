/** Grows the stage's one geometry, and the little helpers every piece of the stage shares. */

import { BufferAttribute, BufferGeometry } from 'three';

import { AIR, FLOOR } from './diorama.data';
import type { Stage } from './dioramaRules';
import { KIND } from './stageMaterial';

export type Rgb = readonly number[];
export const WHITE: Rgb = [1, 1, 1];

/** Grows the one geometry. */
export class Builder {
  readonly at: number[] = [];
  readonly uv: number[] = [];
  readonly tint: number[] = [];
  readonly what: number[] = [];
  readonly index: number[] = [];

  /** `sway` how far the wind moves it (0 to 1), `phase` its own offset (or seed) in the wind; both are read by the shader. */
  point(
    p: Rgb,
    u: number,
    v: number,
    rgb: Rgb,
    a: number,
    kind: number,
    haze: number,
    sway = 0,
    phase = 0,
  ): number {
    this.at.push(p[0] ?? 0, p[1] ?? 0, p[2] ?? 0);
    this.uv.push(u, v);
    this.tint.push(rgb[0] ?? 1, rgb[1] ?? 1, rgb[2] ?? 1, a);
    this.what.push(kind, haze, sway, phase);
    return this.at.length / 3 - 1;
  }

  quad(a: number, b: number, c: number, d: number): void {
    this.index.push(a, b, c, a, c, d);
  }

  done(): BufferGeometry {
    const g = new BufferGeometry();
    const put = (name: string, list: number[], n: number): void =>
      void g.setAttribute(name, new BufferAttribute(new Float32Array(list), n));
    put('position', this.at, 3);
    put('uv', this.uv, 2);
    put('tint', this.tint, 4);
    put('what', this.what, 4);
    g.setIndex(this.index);
    return g;
  }
}

/** The air in front of depth share `z`: none on the play plane, thicker toward the fence and behind it. */
export function hazeAt(s: Stage, z: number): number {
  const fence = s.tall ? FLOOR.fence.tall : FLOOR.fence.wide;
  if (z >= 0) return 0;
  if (z >= fence) return AIR.atFence * (z / fence);
  return AIR.atFence + (AIR.behind - AIR.atFence) * Math.min(1, (fence - z) * 4);
}

export function blob(b: Builder, at: Rgb, halfW: number, halfD: number, a: number): void {
  const [x = 0, y = 0, z = 0] = at;
  const p = (u: number, v: number): number =>
    b.point([x + u * halfW, y, z + v * halfD], u, v, WHITE, a, KIND.blob, 0);
  b.quad(p(-1, -1), p(1, -1), p(1, 1), p(-1, 1));
}
