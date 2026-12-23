/** A world's round shape (pure, unit-tested): which of the five wave slots it plays, and which clears light its padlocks. */

import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { WAVES_PER_ROUND } from '../carnival.data';
import { OPENING_PACES, PLAIN_PACE, type PlacePace } from './placePace.data';

/** The round shape of `placeId` (an unknown place plays the plain five waves). */
export function paceFor(placeId: string): PlacePace {
  const i = MAP_PLACES.findIndex((p) => p.id === placeId);
  return (i >= 0 ? OPENING_PACES[i] : undefined) ?? PLAIN_PACE;
}

/** The slot `placeId` plays after slot `inRound`, or null when `inRound` is its last (the boss comes next). */
export function nextSlot(placeId: string, inRound: number): number | null {
  return paceFor(placeId).slots.find((s) => s > inRound) ?? null;
}

/** The slot of the round's last wave in `placeId` (the boss's wave). */
export function lastSlot(placeId: string): number {
  const slots = paceFor(placeId).slots;
  return slots[slots.length - 1] ?? WAVES_PER_ROUND;
}

/** Whether slot `inRound` is played in `placeId`. */
export function playsSlot(placeId: string, inRound: number): boolean {
  return paceFor(placeId).slots.includes(inRound);
}

/** The global wave number of slot `inRound` of lap `round` (1-based). */
export function waveAt(round: number, inRound: number): number {
  return round * WAVES_PER_ROUND + inRound;
}
