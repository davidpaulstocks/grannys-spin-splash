/** The Car gang's skeletons (docs/WORLD_CAR_2026-12-30.md): the ten rig files, who wears which, and how each stands and takes water. Fetched with the place's pack. */

import type { CreatureKind } from '../../creatures/cast.data';

export const CAR_RIG_IDS = [
  'ca_dice',
  'ca_cone',
  'ca_dog',
  'ca_map',
  'ca_sat',
  'ca_belt',
  'ca_crisps',
  'ca_wiper',
  'ca_key',
  'ca_sweets',
] as const;
export type CarRigId = (typeof CAR_RIG_IDS)[number];

const ground = (rig: CarRigId): { readonly rig: CarRigId; readonly motion: 'ground' } => ({
  rig,
  motion: 'ground',
});

export const CAR_RIG_OF_GANG = {
  gang_car_dice: ground('ca_dice'),
  gang_car_cone: ground('ca_cone'),
  gang_car_dog: ground('ca_dog'),
  gang_car_map: { rig: 'ca_map', motion: 'fly' },
  gang_car_sat: ground('ca_sat'),
  gang_car_belt: ground('ca_belt'),
  gang_car_crisps: ground('ca_crisps'),
  gang_car_wiper: ground('ca_wiper'),
  gang_car_key: ground('ca_key'),
  gang_car_sweets: ground('ca_sweets'),
} as const;

const kind = (hz: number, turn: number, rest: number, wet: CreatureKind['wet']): CreatureKind => ({
  look: 'plain',
  hz,
  turn,
  rest,
  limbs: {},
  wet,
});

/** Steps a second, how far it turns with its way, how far it stands turned, and what a splash does to its colour. */
export const CAR_RIG_KINDS: Readonly<Record<CarRigId, CreatureKind>> = {
  ca_dice: kind(1.9, 0.7, 0.3, [0.95, 1, 1.3]),
  ca_cone: kind(1.8, 0.75, 0.3, [0.95, 1, 1.4]),
  ca_dog: kind(1.7, 0.75, 0.35, [0.9, 1, 1.4]),
  ca_map: kind(2.4, 0.7, 0.35, [0.85, 0.95, 1.2]),
  ca_sat: kind(1.7, 0.6, 0.25, [0.95, 1, 1.4]),
  ca_belt: kind(1.2, 0.8, 0.4, [0.9, 1, 1.3]),
  ca_crisps: kind(1.4, 0.65, 0.3, [0.9, 1, 1.4]),
  ca_wiper: kind(2, 0.7, 0.3, [0.9, 1, 1.25]),
  ca_key: kind(2, 0.7, 0.3, [0.9, 1.05, 1.4]),
  ca_sweets: kind(0.8, 0.5, 0.25, [0.9, 1, 1.35]),
};

/** The ones whose stride is a leap. */
export const CAR_HOPPERS: readonly CarRigId[] = ['ca_dice', 'ca_sat'];
