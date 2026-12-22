/** A hit's impact, as pure rules: how strong it is, then the hit-stop, nudge, recoil and spray that follow from it. */

import { HITSTOP, LIGHT, NUDGE, RECOIL, SPRAY, STRENGTH } from './impact.data';

export interface Recoil {
  /** The squash-and-stretch kick, 0..1.7 (the target's own decay brings it back). */
  squash: number;
  flashMs: number;
  /** Knock-back in px along the bomb's way (it eases off, so the target springs back). */
  knock: number;
  /** The wobble swing, radians. */
  spin: number;
}

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

/** 0.55..2.1: bigger for a bigger bomb, a longer chain and a bullseye; smaller for a graze or a tiny bomb. */
export function impactStrength(size: number, chain: number, quality: string): number {
  const s = clamp(size, STRENGTH.sizeMin, STRENGTH.sizeMax);
  const c = 1 + clamp(chain, 0, STRENGTH.chainMax) * STRENGTH.perChain;
  const q = quality === 'bullseye' ? STRENGTH.bullseye : quality === 'graze' ? STRENGTH.graze : 1;
  return clamp(s * c * q, STRENGTH.min, STRENGTH.max);
}

/** The target's hit-stop in ms: 60 to 80 for a full hit, shorter for a weak one, 60% of that on a slow phone. */
export function hitStopMs(strength: number, low: boolean): number {
  const k = clamp((strength - STRENGTH.min) / (HITSTOP.fullAt - STRENGTH.min), 0, 1);
  const ms = HITSTOP.minMs + (HITSTOP.maxMs - HITSTOP.minMs) * k;
  return Math.round(low ? ms * HITSTOP.lowShare : ms);
}

/** The camera nudge's strength (Phaser shake intensity): a little for a small hit, more with a chain. */
export function nudgeAmount(strength: number): number {
  return Math.min(NUDGE.max, NUDGE.base + NUDGE.perStrength * strength);
}

/** How a target of `size` px recoils from a hit of `strength`; a `big` hit (not a graze) kicks harder; a light target spins more. */
export function recoilFor(strength: number, big: boolean, size: number): Recoil {
  const k = big ? strength : strength * 0.6;
  const light = clamp((RECOIL.lightSize - size) / RECOIL.lightSize, 0, 1);
  return {
    squash: Math.min(RECOIL.squashMax, RECOIL.squash * k),
    flashMs: Math.min(RECOIL.flashMaxMs, RECOIL.flashMs * (0.7 + 0.3 * k)),
    knock: RECOIL.knockPx * k,
    spin: RECOIL.spin * (0.6 + 0.4 * k) * (1 + light * RECOIL.lightBonus),
  };
}

/** How many droplets fly off a hit (half on a slow phone, never under 3). */
export function sprayCount(strength: number, low: boolean): number {
  const n = Math.min(SPRAY.max, Math.round(SPRAY.base + SPRAY.perStrength * strength));
  return low ? Math.max(3, Math.ceil(n / 2)) : n;
}

/** The wobble's turn in radians while `leftMs` of `totalMs` remain: a swing that dies away, `amp` at its widest. */
export function wobbleRot(leftMs: number, amp: number, totalMs: number): number {
  return leftMs > 0 ? Math.sin(leftMs * 0.05) * amp * (leftMs / totalMs) : 0;
}

/** How many px across a kill's glow is: by the target's size and the chain, inside its limits. */
export function killGlowPx(size: number, chain: number): number {
  const c = 1 + clamp(chain, 0, LIGHT.chainMax) * LIGHT.perChain;
  return clamp(size * LIGHT.killShare * c, LIGHT.killMinPx, LIGHT.killMaxPx);
}
