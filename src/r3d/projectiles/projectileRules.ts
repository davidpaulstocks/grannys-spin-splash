/** The 3D shots' pure rules: the wobble, what a shot sheds as it flies, how a bit moves and dies. No three.js. Unit-tested. */

import { ONE_FX } from '../../scenes/carnival/onebomb/onebomb.data';
import { oneOr } from '../../scenes/carnival/onebomb/onebombRules';
import type { P3 } from '../project';
import { BIT, PROJECTILE_CAPS } from './projectile.data';
import type { ProjectileSpec } from './projectile.types';

export interface Bit {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  /** Seconds left, and seconds given. */
  left: number;
  readonly life: number;
  readonly size: number;
  readonly colour: number;
  readonly turn: number;
}

export type Rand = () => number;

export function capsFor(lowPower: boolean): { shots: number; bits: number } {
  return lowPower
    ? { shots: PROJECTILE_CAPS.shotsLow, bits: PROJECTILE_CAPS.bitsLow }
    : { shots: PROJECTILE_CAPS.shots, bits: PROJECTILE_CAPS.bits };
}

/** The shot's scale along its flight and across it: it stretches and squashes, and keeps its volume. */
export function wobbleAt(
  spec: ProjectileSpec,
  ageS: number,
  stretch: number,
): { along: number; across: number } {
  const along = stretch * (1 + spec.wobble * Math.sin(ageS * spec.wobbleHz * Math.PI * 2));
  return { along, across: 1 / Math.sqrt(along) };
}

/** How many bits to shed after flying `moved` px with `carry` px owed, and what is owed next. */
export function shed(carry: number, moved: number, everyPx: number): { n: number; carry: number } {
  const owed = carry + moved;
  const n = Math.floor(owed / everyPx);
  return { n: Math.min(n, BIT.mostAFrame), carry: owed - n * everyPx };
}

const spread = (by: number, rand: Rand): number => 1 - by + 2 * by * rand();

function bit(at: P3, v: P3, size: number, lifeS: number, colour: number, rand: Rand): Bit {
  const life = lifeS * (1 - BIT.lifeSpread * rand());
  return {
    x: at.x,
    y: at.y,
    z: at.z,
    vx: v.x,
    vy: v.y,
    vz: v.z,
    left: life,
    life,
    size: size * spread(BIT.sizeSpread, rand),
    colour,
    turn: rand() * Math.PI * 2,
  };
}

const dealt = (spec: ProjectileSpec, i: number): number =>
  spec.bits[i % spec.bits.length] as number;

/** One bit left behind a shot of radius `r` at `at`, flying at `v` px/s. */
export function trailBit(
  spec: ProjectileSpec,
  at: P3,
  r: number,
  v: P3,
  i: number,
  rand: Rand,
): Bit {
  const { size, keep, stray } = spec.trail;
  // Where a throw is one bomb its trail is short and soft.
  const lifeS = Math.min(spec.trail.lifeS, oneOr<number>(Infinity, ONE_FX.trailLifeS));
  const side = (): number => (rand() * 2 - 1) * stray;
  const loose = (): number => (rand() * 2 - 1) * r * 0.4;
  return bit(
    { x: at.x + loose(), y: at.y + loose(), z: at.z },
    { x: v.x * keep + side(), y: v.y * keep + side(), z: v.z * keep },
    size * r,
    lifeS,
    dealt(spec, i),
    rand,
  );
}

/** The bits a landing throws, all round and a little up and toward the eye. */
export function burstBits(spec: ProjectileSpec, at: P3, r: number, rand: Rand): Bit[] {
  const { count, speed, up, towardEye, size, lifeS } = spec.burst;
  return Array.from({ length: count }, (_, i) => {
    const a = ((i + rand() * 0.8) / count) * Math.PI * 2;
    const k = speed * (0.45 + 0.55 * rand());
    const v = { x: Math.cos(a) * k, y: Math.sin(a) * k + up, z: towardEye * rand() };
    return bit(at, v, size * r, lifeS, dealt(spec, i), rand);
  });
}

/** Adds bits to a full pool by letting the oldest go. */
export function pour(pool: Bit[], more: readonly Bit[], cap: number): void {
  pool.push(...more);
  if (pool.length > cap) pool.splice(0, pool.length - cap);
}

/** Moves every bit and drops the dead ones. */
export function stepBits(pool: Bit[], gravity: number, dtS: number): void {
  let kept = 0;
  for (const b of pool) {
    b.left -= dtS;
    if (b.left <= 0) continue;
    b.vy -= gravity * dtS;
    b.x += b.vx * dtS;
    b.y += b.vy * dtS;
    b.z += b.vz * dtS;
    pool[kept++] = b;
  }
  pool.length = kept;
}

/** A bit's size now: whole for the first part of its life, then away to nothing. */
export function bitSize(b: Bit): number {
  return b.size * Math.min(1, b.left / b.life / (1 - BIT.shrinkFrom));
}

/** How much longer than wide a droplet is at its speed. */
export function bitStretch(b: Bit): number {
  return 1 + Math.min(1, Math.hypot(b.vx, b.vy, b.vz) / BIT.stretchAt) * BIT.stretchMost;
}
