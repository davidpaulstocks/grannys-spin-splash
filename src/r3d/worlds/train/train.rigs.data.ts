/** The Train gang's skeletons (docs/WORLD_TRAIN_2026-12-30.md): the ten rig files, who wears which, and how each stands and takes water. Spread into `rigged/rigged.data.ts` and `rigged/rigArt.data.ts` by one line each. */

import type { CreatureKind } from '../../creatures/cast.data';

export const TRAIN_RIG_IDS = [
  'tr_bag',
  'tr_punch',
  'tr_pigeon',
  'tr_puff',
  'tr_mouse',
  'tr_ticket',
  'tr_lamp',
  'tr_trolley',
  'tr_buffer',
  'tr_stack',
] as const;
export type TrainRigId = (typeof TRAIN_RIG_IDS)[number];

const ground = (rig: TrainRigId): { readonly rig: TrainRigId; readonly motion: 'ground' } => ({
  rig,
  motion: 'ground',
});

export const TRAIN_RIG_OF_GANG = {
  gang_tr_bag: ground('tr_bag'),
  gang_tr_punch: ground('tr_punch'),
  gang_tr_pigeon: { rig: 'tr_pigeon', motion: 'fly' },
  gang_tr_puff: { rig: 'tr_puff', motion: 'fly' },
  gang_tr_mouse: ground('tr_mouse'),
  gang_tr_ticket: ground('tr_ticket'),
  gang_tr_lamp: ground('tr_lamp'),
  gang_tr_trolley: ground('tr_trolley'),
  gang_tr_buffer: ground('tr_buffer'),
  gang_tr_stack: ground('tr_stack'),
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
export const TRAIN_RIG_KINDS: Readonly<Record<TrainRigId, CreatureKind>> = {
  tr_bag: kind(1.9, 0.75, 0.3, [0.9, 1, 1.3]),
  tr_punch: kind(1.9, 0.75, 0.35, [0.95, 1, 1.4]),
  tr_pigeon: kind(2.6, 0.75, 0.35, [0.9, 1, 1.3]),
  tr_puff: kind(1.2, 0.7, 0.3, [0.85, 0.95, 1.2]),
  tr_mouse: kind(2, 0.7, 0.3, [0.9, 1, 1.4]),
  tr_ticket: kind(2, 0.55, 0.25, [0.95, 1.05, 1.4]),
  tr_lamp: kind(1.4, 0.55, 0.22, [0.95, 1, 1.4]),
  tr_trolley: kind(1.2, 0.65, 0.3, [0.9, 1, 1.25]),
  tr_buffer: kind(1, 0.45, 0.2, [0.9, 1, 1.3]),
  tr_stack: kind(0.8, 0.5, 0.25, [0.9, 1, 1.25]),
};

/** The ones whose stride is a leap. */
export const TRAIN_HOPPERS: readonly TrainRigId[] = ['tr_bag', 'tr_punch'];
