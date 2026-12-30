/** The Office gang's skeletons (docs/WORLD_OFFICE_2026-12-30.md): the ten rig files, who wears which, and how each stands and takes water. Spread into `rigged/rigged.data.ts` and `rigged/rigArt.data.ts` by one line each. */

import type { CreatureKind } from '../../creatures/cast.data';

export const OFFICE_RIG_IDS = [
  'of_mouse',
  'of_stapler',
  'of_plane',
  'of_tape',
  'of_cash',
  'of_pencil',
  'of_lamp',
  'of_chair',
  'of_cabinet',
  'of_copier',
] as const;
export type OfficeRigId = (typeof OFFICE_RIG_IDS)[number];

const ground = (rig: OfficeRigId): { readonly rig: OfficeRigId; readonly motion: 'ground' } => ({
  rig,
  motion: 'ground',
});

export const OFFICE_RIG_OF_GANG = {
  gang_of_mouse: ground('of_mouse'),
  gang_of_stapler: ground('of_stapler'),
  gang_of_plane: { rig: 'of_plane', motion: 'fly' },
  gang_of_tape: ground('of_tape'),
  gang_of_cash: ground('of_cash'),
  gang_of_pencil: ground('of_pencil'),
  gang_of_lamp: ground('of_lamp'),
  gang_of_chair: ground('of_chair'),
  gang_of_cabinet: ground('of_cabinet'),
  gang_of_copier: ground('of_copier'),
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
export const OFFICE_RIG_KINDS: Readonly<Record<OfficeRigId, CreatureKind>> = {
  of_mouse: kind(2, 0.75, 0.3, [0.9, 1, 1.4]),
  of_stapler: kind(1.8, 0.8, 0.35, [0.95, 1, 1.4]),
  of_plane: kind(2.4, 0.8, 0.4, [0.85, 0.95, 1.2]),
  of_tape: kind(1.1, 0.8, 0.4, [0.9, 1, 1.4]),
  of_cash: kind(1.9, 0.7, 0.3, [0.9, 1.05, 1.4]),
  of_pencil: kind(2, 0.7, 0.3, [0.95, 1.05, 1.5]),
  of_lamp: kind(1.4, 0.65, 0.25, [0.95, 1, 1.4]),
  of_chair: kind(1.2, 0.65, 0.3, [0.9, 1, 1.4]),
  of_cabinet: kind(1, 0.6, 0.3, [0.9, 1, 1.25]),
  of_copier: kind(0.8, 0.5, 0.25, [0.9, 1, 1.25]),
};

/** The ones whose stride is a leap. */
export const OFFICE_HOPPERS: readonly OfficeRigId[] = ['of_stapler', 'of_pencil'];
