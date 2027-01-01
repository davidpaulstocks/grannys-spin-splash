/** A world's round shape (pure, unit-tested): which of the five wave slots it plays, and which clears light its padlocks. */

import { WAVES_PER_ROUND } from '../carnival.data';
import { fastWorld } from '../fastworlds/fastWorlds';
import { FAST_PACE } from '../fastworlds/fastWorlds.data';
import { quickPace } from '../gardenlen/gardenLen';
import {
  MIDDLE_PACE,
  MIDDLE_WORLDS,
  OPENING_PACES,
  PLAIN_PACE,
  type PlacePace,
} from './placePace.data';
import { stageOf } from '../wheel/stage';

/** The round shape of `placeId` (an unknown place plays the plain five waves). */
export function paceFor(placeId: string): PlacePace {
  const quick = quickPace(placeId);
  if (quick) return quick;
  if (fastWorld(placeId)) return FAST_PACE;
  const i = stageOf(placeId);
  if (i < 0) return PLAIN_PACE;
  const opening = OPENING_PACES[i];
  if (opening) return opening;
  return i < OPENING_PACES.length + MIDDLE_WORLDS ? MIDDLE_PACE : PLAIN_PACE;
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
