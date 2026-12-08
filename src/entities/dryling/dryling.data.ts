/**
 * The Dry-lings (docs/DRY_SPELL_PLAN.md): creatures of the Dry Spell that dry instruments and must
 * be soaked away. A small one comes in act two (one of four kinds, always the same for a place), the
 * boss, Sir Blowdry, in act three. Every number of the mechanic is here.
 */

import { SPRITE_KEYS } from '../../assets/keys';
import type { Material } from '../../audio/asmr/materials';

/** The four small Dry-lings, in the order the journey hands them out (place index modulo four). */
export const SMALL_KINDS = ['sponge', 'hairdryer', 'sunlamp', 'towel'] as const;
export type SmallDrylingKind = (typeof SMALL_KINDS)[number];

/** What each small Dry-ling sounds like when water lands on it. */
export const DRYLING_MATERIAL: Readonly<Record<SmallDrylingKind | 'boss', Material>> = {
  sponge: 'wood',
  hairdryer: 'metal',
  sunlamp: 'glass',
  towel: 'skin',
  boss: 'metal',
};

/** The small Dry-ling of act two. */
export const SMALL_DRYLING = {
  /** The first place of the journey (0 is the Garden) whose show has one: the first two shows are left clear (in the first playtest three of the four players who met one never squirted it). */
  fromPlace: 2,
  /** It arrives this far into the act, ms of act time. */
  arriveActMs: 8000,
  /** Seconds of water (or tap seconds) that soak it away. */
  soakSeconds: 1.5,
  /** The instrument it dries winds down this many times as fast, and cannot hold full speed. */
  dryDecayScale: 3,
  /** Its picture's height, px, and how far beside its instrument it settles (x the instrument's radius). */
  heightPx: 110,
  sideGap: 0.95,
  /** The coins it pays when soaked, as a share of a visitor's yardstick (`visitorScale`): a thief shooed pays 0.02 and a treat 0.08. */
  payFraction: 0.03,
} as const;

/** Sir Blowdry, the boss of act three. */
export const SIR_BLOWDRY = {
  /** The first place of the journey (0 is the Garden) whose show he comes to: never a player's first show. */
  fromPlace: 1,
  /** He arrives this far into the act, ms, or as soon as the act's star is 90% full, whichever is first (so he always comes). */
  arriveActMs: 16000,
  /** He moves to the fastest-spinning instrument this often, ms, and the move takes this long. */
  moveEveryMs: 3500,
  moveMs: 700,
  /** Seconds of water to soak him at the first place of the journey and at the last (linear between). */
  firstSoakSeconds: 2.5,
  lastSoakSeconds: 6,
  /** In a player's first show, his health is this share of that. */
  firstShowHealthScale: 0.5,
  /** Every instrument within this many spinner spacings of him winds down this many times as fast. */
  reachSpacings: 1.6,
  windDecayScale: 2.5,
  /** While he is there the act's star cannot fill past this. */
  fillCap: 0.9,
  /** His picture's height, px. */
  heightPx: 176,
  /** The coins he pays when soaked: a treat pays 0.08 of the yardstick, he pays half as much again. */
  payFraction: 0.12,
  /** The warm cone: how long it is, in spacings, and how its pulse goes (ms per cycle and the share it swells by). */
  coneSpacings: 1.5,
  conePulseMs: 1300,
  conePulseShare: 0.08,
} as const;

/** How much of its health a tap counts for, in seconds of water. */
export const TAP_WATER_SECONDS = 0.5;
/** Coins can never be fewer than this (the visitors' floor). */
export const DRYLING_MIN_PAY = 2;

/** The health ring: how many pieces it has and how far outside the picture it stands (x the picture's half height). */
export const HEALTH_RING = { pieces: 12, radiusScale: 0.6, thickness: 7 } as const;

/** How long a Dry-ling takes to arrive (it drops in), flinch on a hit, and spin away when soaked, ms. */
export const DRYLING_MOTION = { arriveMs: 450, flinchMs: 140, leaveMs: 650 } as const;

/** Where a Dry-ling's picture is loaded from. */
export function drylingPicture(id: SmallDrylingKind | 'boss'): { key: string; path: string } {
  return { key: SPRITE_KEYS.dryling(id), path: SPRITE_KEYS.drylingPath(id) };
}
