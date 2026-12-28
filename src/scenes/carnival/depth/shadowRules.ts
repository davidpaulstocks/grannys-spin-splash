/** Pure rules of the creatures' shadows (unit-tested): always close to the body, and only where there is something to fall on. */

import { FLOORED, SHADOW } from './depth.data';

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

export interface Field {
  readonly top: number;
  readonly bottom: number;
}

export interface Halo {
  /** Where it sits from the body's middle: down and right, away from the light. */
  readonly dx: number;
  readonly dy: number;
  readonly alpha: number;
}

/** The soft dark behind a body of `size` at height `y`: gone at the top of the field (sky) and in the blaster's band under it. */
export function haloFor(y: number, size: number, f: Field, boss = false): Halo {
  const { min, x, y: down } = SHADOW.haloOffset;
  const max = boss ? SHADOW.boss.max : SHADOW.haloOffset.max;
  const alpha = boss ? SHADOW.boss.alpha : SHADOW.haloAlpha;
  const d = Math.max(min, Math.min(max, size * SHADOW.haloOffset.share));
  const sky = clamp01((y - f.top) / ((f.bottom - f.top) * SHADOW.skyShare));
  const low = clamp01((f.bottom - y) / (Math.min(size, SHADOW.lowFrom) / 2));
  return { dx: d * x, dy: d * down, alpha: alpha * sky * low };
}

export interface Contact {
  readonly dx: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly alpha: number;
}

/** The shadow at the feet of a body landing on the field's floor; null once it is more than half its size off it. */
export function contactShadow(y: number, size: number, f: Field): Contact | null {
  const feet = y + size / 2;
  const near = clamp01(1 - (f.bottom - feet) / (size * SHADOW.contact.reach));
  // Under the line altogether is the blaster's band: a body coming up from there has none.
  if (near <= 0 || y > f.bottom) return null;
  const width = size * SHADOW.contact.wide * (0.6 + 0.4 * near);
  const height = width * SHADOW.contact.tall;
  return {
    dx: size * SHADOW.contact.right,
    y: f.bottom - height / 2,
    width,
    height,
    alpha: SHADOW.contact.alpha * near * near,
  };
}

/** Whether the painting of `placeId` has its floor where creatures land. */
export function hasFloor(placeId: string, portrait: boolean): boolean {
  return FLOORED[portrait ? 'tall' : 'wide'].includes(placeId);
}
