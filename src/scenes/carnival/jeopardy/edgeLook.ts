/**
 * The shape of the red edge a lost heart shows (pure, unit-tested; drawn by `EdgeVignette` from the
 * strips `feelArt` bakes). QA, 2026-12-23: on a bright backdrop a lost heart barely showed. The band
 * was thin, its strongest fifth sat outside the view (the overhang kept for the shake), its red was
 * light and it was gone in a blink. Now the band is thicker, it is solid from the very edge of the
 * view for a rim before it fades inward, its red is the palette's danger red darkened (it darkens a
 * bright backdrop as well as reddening it: `FLASH.colour`) and a hit's red holds a moment before it
 * fades. The safety caps do not move: no red is more opaque than `FLASH.maxAlpha`, no more than
 * `FLASH.maxPerSecond` flashes begin in a second.
 */

import { FLASH } from './damageFeel.data';
import { capRed } from './damageFeelRules';

export const EDGE_LOOK = {
  /** The strip picture's length past the view's edge (the overhang, which the shake may show), as a share of its length. */
  overhangShare: 0.2,
  /** It is solid over this share of its length from its outer end: the overhang and a rim inside the view. */
  solidShare: 0.36,
  /** Then it falls to clear with this power (1 a straight ramp, more hugs the edge). */
  fall: 1,
  /** A hit's red holds at its peak this long before it fades, ms. */
  holdMs: 150,
  /** The baked strip's length, texels (it is stretched to the band). */
  texels: 128,
} as const;

const clamp01 = (v: number): number => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));

/** What a band is laid out with: the part that shows (`thick`), the overhang beyond the view and the whole strip's length, px. */
export interface EdgeBand {
  readonly thick: number;
  readonly overhang: number;
  readonly length: number;
}

/** The band for a screen whose short side is `short` logical px (thinner on a phone). */
export function edgeBand(short: number, lowPower: boolean): EdgeBand {
  const thick = Math.round((lowPower ? FLASH.shareLowPower : FLASH.share) * Math.max(0, short));
  const length = thick / (1 - EDGE_LOOK.overhangShare);
  return { thick, overhang: length - thick, length };
}

/** The strip's alpha (0 to 1) at `u` along it, 0 its outer end and 1 its inner end: solid over the overhang and the rim, then falling to clear. */
export function edgeProfile(u: number): number {
  const k = clamp01(u);
  if (k <= EDGE_LOOK.solidShare) return 1;
  return Math.pow(1 - (k - EDGE_LOOK.solidShare) / (1 - EDGE_LOOK.solidShare), EDGE_LOOK.fall);
}

/** The alpha a band shows at the very edge of the view: its whole peak, never a share of it. */
export function edgeAtView(): number {
  return edgeProfile(EDGE_LOOK.overhangShare);
}

/** A hit's red `ms` after it, asking for `peak`: up in `FLASH.attackMs`, held for `holdMs`, then an easing fade over `fadeMs`; never past the cap. */
export function hitPulse(ms: number, peak: number, fadeMs: number): number {
  const fading = ms - FLASH.attackMs - EDGE_LOOK.holdMs;
  if (ms < 0 || fading >= fadeMs) return 0;
  const top = capRed(peak);
  if (ms < FLASH.attackMs) return top * (ms / FLASH.attackMs);
  if (fading <= 0) return top;
  const k = 1 - fading / Math.max(1, fadeMs);
  return top * k * k;
}

/** How long a hit's red lasts, ms (the rise, the hold and the fade). */
export function hitPulseMs(fadeMs: number): number {
  return FLASH.attackMs + EDGE_LOOK.holdMs + fadeMs;
}
