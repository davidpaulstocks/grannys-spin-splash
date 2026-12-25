/**
 * The musician card shown as a singer is freed (owner, 2026-12-25): a framed card with the bandleader's
 * picture, name and instrument, its border in a rarity colour by place. Every number lives here.
 */

import type { GunRarity } from '../../../entities/gun/gun.types';

/** Kill switch: false frees the singer with no card. */
export const MUSICIAN_CARD_ON = true;

/** The card's rarity by journey index: the first places common, later ones rarer. */
export function cardRarity(index: number): GunRarity {
  if (index < 3) return 'common';
  if (index < 8) return 'rare';
  if (index < 13) return 'epic';
  if (index < 18) return 'legendary';
  return 'mythic';
}

/** Each place's bandleader's instrument (a picture in `public/sprites/instruments/`), by place id. */
export const LEADER_INSTRUMENT: Readonly<Record<string, string>> = {
  garden: 'flute',
  kitchen: 'saxophone',
  workshop: 'electric_guitar',
  toyshop: 'glockenspiel',
  funfair: 'cymbal',
  disco: 'synthesiser',
  bowling: 'double_bass',
  office: 'vibraphone',
  stadium: 'bass_drum',
  cricket: 'marimba',
  car: 'electric_piano',
  train: 'banjo',
  saloon: 'acoustic_guitar',
  desert: 'congas',
  jungle: 'marimba',
  dino: 'marimba',
  beach: 'maracas',
  speedboat: 'electric_guitar',
  ship: 'violin',
  sea: 'glockenspiel',
  castle: 'flute',
  haunted: 'theremin',
  mountains: 'accordion',
  antarctica: 'glockenspiel',
  space: 'robot_singer',
};

export const MUSICIAN_CARD = {
  /** Card size, logical px, by orientation. */
  w: { portrait: 300, landscape: 250 },
  h: { portrait: 400, landscape: 334 },
  border: 12,
  radius: 26,
  /** Beats, ms from the cage's burst: wait for the burst's own flash, flip in, hold, fly to its spot. */
  delayMs: 260,
  inMs: 320,
  holdMs: 1200,
  flyMs: 480,
  /** The card ends its flight this share of its size. */
  endScale: 0.18,
  /** The instrument badge's diameter, px. */
  badgePx: 78,
  depth: 9100,
} as const;
