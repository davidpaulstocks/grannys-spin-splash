/** Place bosses (pure): the row for any place, its picture, its phases and its place on the journey. */

import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import type { BossAttack, BossDefRow, BossPhase } from '../boss.data';
import { bossForRound } from '../bossRules';
import {
  BOSS_HP,
  BOSS_SCALING,
  DEFAULT_WEAK,
  NEWCOMER_BOSS_HP,
  PLACE_BOSSES,
  type Archetype,
  type PlaceBoss,
} from './placeBosses.data';
import { bossesOn } from './bossesArm';

/** The target-def id of a place boss that has no def of its own yet. */
export const placeBossDefId = (placeId: string): string => `boss_p_${placeId}`;

/** A place's index on the journey (0 is the Garden); unknown places count as the first. */
export function journeyIndexOf(placeId: string): number {
  return Math.max(
    0,
    MAP_PLACES.findIndex((p) => p.id === placeId),
  );
}

/** The boss entry of a place; an unknown place gets the Garden's. */
export function placeBossOf(placeId: string): PlaceBoss {
  const b = PLACE_BOSSES.find((p) => p.placeId === placeId) ?? PLACE_BOSSES[0];
  if (!b) throw new Error('No place bosses');
  return b;
}

/** The def id that draws a place's boss: its existing def, else its own. */
export function bossDefIdFor(placeId: string): string {
  const b = placeBossOf(placeId);
  return b.existing ?? placeBossDefId(b.placeId);
}

/** The three shared phases' skeleton: when each begins, how fast the boss sways, its rest and its warning. */
const SKELETON = [
  { fromShare: 1, moveScale: 1, gapMs: 2600, tellMs: 800 },
  { fromShare: 0.66, moveScale: 1.4, gapMs: 2000, tellMs: 650 },
  { fromShare: 0.33, moveScale: 1.9, gapMs: 1500, tellMs: 480 },
] as const;

/** Each archetype's attacks in each of the three phases: [attack, count, speed]. */
const MIX: Readonly<
  Record<Archetype, readonly (readonly (readonly [BossAttack['id'], number, number])[])[]>
> = {
  bomber: [
    [
      ['volley', 3, 330],
      ['rain', 5, 260],
    ],
    [
      ['volley', 5, 400],
      ['fan', 5, 340],
      ['rain', 8, 300],
    ],
    [
      ['volley', 7, 460],
      ['ring', 10, 280],
      ['fan', 7, 400],
    ],
  ],
  sprinkler: [
    [
      ['rain', 6, 270],
      ['volley', 3, 320],
    ],
    [
      ['rain', 10, 310],
      ['fan', 5, 330],
    ],
    [
      ['rain', 14, 340],
      ['ring', 10, 280],
      ['volley', 6, 440],
    ],
  ],
  fanner: [
    [
      ['fan', 5, 320],
      ['volley', 3, 330],
    ],
    [
      ['fan', 7, 360],
      ['rain', 6, 290],
      ['volley', 5, 400],
    ],
    [
      ['fan', 9, 420],
      ['ring', 10, 290],
      ['volley', 7, 460],
    ],
  ],
  ringer: [
    [
      ['ring', 8, 260],
      ['volley', 3, 330],
    ],
    [
      ['ring', 10, 290],
      ['fan', 5, 340],
      ['rain', 6, 280],
    ],
    [
      ['ring', 14, 320],
      ['fan', 7, 400],
      ['volley', 7, 460],
    ],
  ],
};

/** The three phases of a boss with `archetype` at journey place `index`: counts and speeds grow along the journey. */
export function phasesFor(archetype: Archetype, index: number): readonly BossPhase[] {
  const more = Math.floor(index / BOSS_SCALING.countEveryPlaces);
  const faster = index * BOSS_SCALING.speedPerPlace;
  return SKELETON.map((s, i) => ({
    ...s,
    attacks: (MIX[archetype][i] ?? []).map(([id, count, speed]) => ({
      id,
      count: count + more,
      speed: speed + faster,
    })),
  }));
}

/** Weak-point hits the boss of journey place `index` takes (fewer at the first three places). */
export function hpAt(index: number): number {
  const ease = NEWCOMER_BOSS_HP[index] ?? 1;
  return Math.round((BOSS_HP.first + index * BOSS_HP.perPlace) * ease);
}

/** The boss row for a place (three phases, an attack mix and HP that follow the journey). */
export function bossRowForPlace(placeId: string): BossDefRow {
  const b = placeBossOf(placeId);
  const index = journeyIndexOf(b.placeId);
  return {
    id: `place_${b.placeId}`,
    defId: bossDefIdFor(b.placeId),
    name: b.name,
    hp: hpAt(index),
    weak: b.weak ?? DEFAULT_WEAK,
    phases: phasesFor(b.archetype, index),
    behaviour: 'hover',
  };
}

/** The boss row to fight: the place's own (arm on), else the old rows taking turns by round. */
export function bossRowFor(placeId: string, round: number): BossDefRow {
  return bossesOn() ? bossRowForPlace(placeId) : bossForRound(round);
}
