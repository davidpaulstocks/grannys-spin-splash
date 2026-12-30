/** The thrown bomb's pure rules: how big it is drawn, how it shrinks into the distance, its lob, its jelly wobble, its shadow, and which look a blaster gets (no Phaser, unit-tested). */

import { COLOUR } from '../../../utils/colour';
import { ammoFor } from '../launchers/ammo.data';
import type { LauncherId } from '../launchers/launcher.types';
import { SIZE_POWER } from '../hitfeel/throw/throw.data';
import { bombFeelOn } from '../hitfeel/throw/throwRules';
import { launcherIdFor } from '../launchers/launcherRules';
import {
  CORE_BY_THING,
  DRAW,
  SHADOW,
  SHAPE_BY_LAUNCHER,
  SKIN_BY_RARITY_RANK,
  TEX,
  WAKE,
} from './look.data';
import type { BlasterLookFacts, CoreId, FlightTraits, LookSpec, ShapeId, Skin } from './look.types';
import { harmonise } from './palette';

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
const unit = (v: number): number => clamp(v, 0, 1);

/** The radius a bomb of hit size `size` is drawn at where it lands, px: grows with the root of the size, capped. */
export function drawRadius(size: number): number {
  const power = bombFeelOn() ? SIZE_POWER : DRAW.power;
  return clamp(DRAW.baseR * Math.pow(Math.max(0, size), power), DRAW.minR, DRAW.maxR);
}

/** How much bigger a bomb is drawn at `progress` (0 at the pouch, 1 where it lands): it leaves near the eye and flies away. */
export function perspective(progress: number): number {
  return 1 + (DRAW.near - 1) * Math.pow(1 - unit(progress), DRAW.nearEase);
}

/** The top of the lob for a flight (or a hop) of `dist` px. */
function arcTop(dist: number, t: FlightTraits, hop: boolean): number {
  const share = hop ? t.hopShare : t.arcShare;
  const max = hop ? t.hopMaxPx : t.arcMaxPx;
  return Math.min(max, share * Math.max(0, dist));
}

/** How far above its line the bomb is drawn at `progress` of a flight of `dist` px: nothing at either end, the lob's top in the middle. */
export function arcLift(progress: number, dist: number, t: FlightTraits, hop = false): number {
  const p = unit(progress);
  return arcTop(dist, t, hop) * 4 * p * (1 - p);
}

/** The lob's slope there: px of lift per px flown (positive while it climbs). */
export function arcSlope(progress: number, dist: number, t: FlightTraits, hop = false): number {
  if (dist <= 0) return 0;
  return (arcTop(dist, t, hop) * 4 * (1 - 2 * unit(progress))) / dist;
}

export interface Stretch {
  /** Scale along the flight. */
  readonly along: number;
  /** Scale across it: the volume stays about the same. */
  readonly across: number;
}

/** The body's squash and stretch `ageMs` after it left the pouch: flung long, then a jelly wobble that dies away to a small steady one. */
export function stretchAt(ageMs: number, t: FlightTraits): Stretch {
  const age = Math.max(0, ageMs);
  const settle = Math.exp(-age / t.wobbleFadeMs);
  const base = t.cruiseStretch + (t.launchStretch - t.cruiseStretch) * settle;
  const along =
    base +
    t.wobble * settle * Math.cos(age * t.wobbleRate) +
    t.wobble * 0.25 * Math.sin(age * t.wobbleRate * 0.7);
  return { along, across: 1 / Math.sqrt(Math.max(0.5, along)) };
}

export interface ShadowLook {
  /** Where the shadow lies from the bomb's own line, px (down and to the right). */
  readonly dx: number;
  readonly dy: number;
  /** Its half width, px, and its darkness. */
  readonly radius: number;
  readonly alpha: number;
}

/**
 * The shadow of a bomb of landing radius `r` at `progress`, `lift` px up its lob. High up (just
 * thrown, or at the top of a lob) it lies far off, wide and faint; coming down it closes in under
 * the bomb, small and dark: the gap is what reads as height.
 */
export function shadowAt(
  progress: number,
  lift: number,
  r: number,
  t: FlightTraits,
  hop = false,
): ShadowLook {
  const high = hop ? 0 : SHADOW.startRadii * Math.pow(1 - unit(progress), 1.1);
  const radii = SHADOW.restRadii + high + Math.max(0, lift) / Math.max(1, r);
  const u = unit((radii - SHADOW.restRadii) / SHADOW.startRadii);
  const alt = radii * r;
  return {
    dx: SHADOW.dx * alt,
    dy: SHADOW.dy * alt,
    radius: r * (SHADOW.sizeRest + (SHADOW.sizeHigh - SHADOW.sizeRest) * u),
    alpha: Math.min(0.5, (SHADOW.alphaRest + (SHADOW.alphaHigh - SHADOW.alphaRest) * u) * t.shadow),
  };
}

/** Which baked size (an index into `TEX.sizes`) a bomb drawn at radius `r` uses. */
export function texIndexFor(r: number): number {
  const i = TEX.sizes.findIndex((s) => r < s.under);
  return i < 0 ? TEX.sizes.length - 1 : i;
}

/** The wake's length behind a bomb of radius `r` flying at `speed` px a second. */
export function wakeLength(speed: number, r: number, t: FlightTraits): number {
  return clamp(speed * t.wakeS, WAKE.minLenPx, Math.max(WAKE.minLenPx, r * 8));
}

/** The skin of a rarity rank (0 common to 8 ultimate). */
export function skinFor(rarityRank: number): Skin {
  const i = clamp(Math.round(rarityRank), 0, SKIN_BY_RARITY_RANK.length - 1);
  return SKIN_BY_RARITY_RANK[i] as Skin;
}

/** The silhouette a launcher family throws. */
export function shapeFor(launcher: LauncherId): ShapeId {
  return SHAPE_BY_LAUNCHER[launcher];
}

/** The core for a blaster's old thing (a flame for a flame, ice for a snowflake); a swirl of water for the rest. */
export function coreFor(thing: string): CoreId {
  return CORE_BY_THING[thing] ?? 'swirl';
}

/**
 * Everything about a blaster's bomb: the silhouette of its launcher, the skin of its rarity, its own
 * colours tuned. With the `pay` arm on (`pay`) the silhouette is that of the payload it then throws.
 */
export function lookFor(g: BlasterLookFacts, pay = false): LookSpec {
  const skin = skinFor(g.rarityRank);
  // The macaron is mint whatever the blaster's colour; its cream takes the blaster's.
  const palette =
    skin.glass === 'macaron'
      ? harmonise(COLOUR.mintGreen, g.particleColour)
      : harmonise(g.particleColour, g.accentColour);
  return {
    gunId: g.id,
    shape: shapeFor(launcherIdFor(g.id, pay)),
    skin,
    core: coreFor(ammoFor(g.id, g.particleColour, g.accentColour).thing),
    palette,
  };
}
