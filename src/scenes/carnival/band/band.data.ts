/**
 * FREE THE BAND: the collection of the 25 caged singers (one a place), shown as cards on the Band
 * screen (`BandScene.ts`). Every number, the rarity table, each singer's instrument and the kill switch
 * live here. A singer is in the collection once the save's `carnivalFreed` holds it; it is SHINY when it
 * was freed with three stars (the best stars are kept, so a replay with three stars makes it shiny).
 */

import type { InstrumentIconId } from '../../../audio/orchestra/icons';
import type { GunRarity } from '../../../entities/gun/gun.types';

/** Kill switch: false takes the Band screen and both ways into it (the win pip, the pause card) away. */
export const BAND_ON = true;

/** The rarities a singer can have (the launchers' palette: `rarityColour`). */
export type BandRarity = Extract<GunRarity, 'common' | 'rare' | 'epic' | 'legendary'>;

/**
 * The rarity by place on the journey: the first journey index each rarity starts at. Early places are
 * common, the last four legendary (7 common, 7 rare, 7 epic, 4 legendary).
 */
export const BAND_RARITY_FROM: readonly (readonly [BandRarity, number])[] = [
  ['common', 0],
  ['rare', 7],
  ['epic', 14],
  ['legendary', 21],
];

/** Gems on a card: how rare it is, said without a word. */
export const RARITY_GEMS: Readonly<Record<BandRarity, number>> = {
  common: 1,
  rare: 2,
  epic: 3,
  legendary: 4,
};

/** The painted instrument each singer holds in its picture (`public/sprites/instruments/`). */
export const BAND_INSTRUMENT: Readonly<Record<string, InstrumentIconId>> = {
  garden: 'flute',
  kitchen: 'saxophone',
  workshop: 'electric_guitar',
  toyshop: 'glockenspiel',
  funfair: 'cymbal',
  disco: 'keytar',
  bowling: 'double_bass',
  office: 'marimba',
  stadium: 'bass_drum',
  cricket: 'snare_drum',
  car: 'keytar',
  train: 'banjo',
  saloon: 'acoustic_guitar',
  desert: 'congas',
  jungle: 'marimba',
  dino: 'vibraphone',
  beach: 'maracas',
  speedboat: 'electric_guitar',
  ship: 'violin',
  sea: 'ships_bell',
  castle: 'tin_whistle',
  haunted: 'theremin',
  mountains: 'accordion',
  antarctica: 'glockenspiel',
  space: 'robot_singer',
};

/** The card's power number (for show only): the first singer's, the rise a place, and a shiny's boost. */
export const BAND_POWER = { first: 100, step: 1.16, shiny: 1.5 } as const;

/** The screen's layout, logical px. */
export const BAND_LAYOUT = {
  columns: { portrait: 4, landscape: 6 },
  /** The grid is never wider than this (a wide phone sideways keeps big cards). */
  maxGridW: { portrait: 680, landscape: 1180 },
  gap: { portrait: 18, landscape: 22 },
  /** A card's height is its width times this. */
  aspect: 1.3,
  /** Kept clear at each side. */
  side: 32,
  /** The header's height (back button and count) under the top strip. */
  headerH: { portrait: 132, landscape: 116 },
  backD: { portrait: 112, landscape: 100 },
  /** The big card: its width at most, and the room kept above and below it. */
  bigW: 520,
  bigRatio: 1.42,
  bigAir: 64,
} as const;

/** The look and its timing. */
export const BAND_LOOK = {
  dimAlpha: 0.9,
  /** Cards pop in one after another this far apart, ms (capped so the last is in by `popMaxMs`). */
  popStaggerMs: 28,
  popMs: 340,
  popMaxMs: 700,
  /** The big card springs out of its tile over this long, ms; its number counts up over `countMs`. */
  bigInMs: 420,
  countMs: 700,
  /** A shiny card's sheen crosses it this often, ms. */
  sheenEveryMs: 2600,
  sheenMs: 900,
  /** The big card's rays turn this many radians a second. */
  raySpin: 0.25,
  /** The silhouette of a singer not yet freed. */
  shadowTint: 0x14162b,
  shadowAlpha: 0.85,
  /** The face of a card not yet freed, and how see-through the whole card is. */
  lockedFace: 0x8a8db0,
  lockedCardAlpha: 0.55,
  depth: { grid: 10, big: 100 },
} as const;

/** A tap on the dark around the cards closes the Band screen (playtest 25f: a player could not find the way out). */
export const BAND_TAP_OUT_CLOSES = true;
