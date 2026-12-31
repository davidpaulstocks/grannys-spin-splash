/** Antarctica's gang, their skeletons (docs/WORLD_ANTARCTICA_2026-12-30.md): the ten rig files, who wears which, and how each stands and takes water. They join the shared tables from the pack (`scenes/carnival/worlds/antarctica.pack.ts`). */

import type { CreatureKind } from '../../creatures/cast.data';

export const ANTARCTICA_RIG_IDS = [
  'an_penguin',
  'an_snow',
  'an_flake',
  'an_krill',
  'an_skua',
  'an_husky',
  'an_seal',
  'an_icicle',
  'an_walrus',
  'an_berg',
] as const;
export type AntarcticaRigId = (typeof ANTARCTICA_RIG_IDS)[number];

export const ANTARCTICA_RIG_OF_GANG = {
  gang_an_penguin: { rig: 'an_penguin', motion: 'ground' },
  gang_an_snow: { rig: 'an_snow', motion: 'ground' },
  gang_an_flake: { rig: 'an_flake', motion: 'fly' },
  gang_an_krill: { rig: 'an_krill', motion: 'fly' },
  gang_an_skua: { rig: 'an_skua', motion: 'fly' },
  gang_an_husky: { rig: 'an_husky', motion: 'ground' },
  gang_an_seal: { rig: 'an_seal', motion: 'ground' },
  gang_an_icicle: { rig: 'an_icicle', motion: 'ground' },
  gang_an_walrus: { rig: 'an_walrus', motion: 'ground' },
  gang_an_berg: { rig: 'an_berg', motion: 'ground' },
} as const;

const kind = (hz: number, turn: number, rest: number, wet: CreatureKind['wet']): CreatureKind => ({
  look: 'plain',
  hz,
  turn,
  rest,
  limbs: {},
  wet,
});

/** Strides a second, how far it turns with its way, how far it stands turned, and what a splash does to its colour. */
export const ANTARCTICA_RIG_KINDS: Readonly<Record<AntarcticaRigId, CreatureKind>> = {
  an_penguin: kind(2.1, 0.6, 0.22, [0.88, 0.98, 1.28]),
  an_snow: kind(1.8, 0.5, 0.2, [0.78, 0.92, 1.12]),
  an_flake: kind(1.5, 0.35, 0.12, [0.9, 1.02, 1.3]),
  an_krill: kind(1.8, 0.5, 0.2, [0.86, 0.98, 1.3]),
  an_skua: kind(1.9, 0.6, 0.25, [0.88, 0.98, 1.28]),
  an_husky: kind(2.2, 0.8, 0.4, [0.88, 0.98, 1.28]),
  an_seal: kind(1.7, 0.6, 0.25, [0.88, 1, 1.28]),
  an_icicle: kind(2, 0.45, 0.18, [0.84, 0.98, 1.16]),
  an_walrus: kind(1.2, 0.55, 0.22, [0.86, 0.96, 1.26]),
  an_berg: kind(0.9, 0.35, 0.12, [0.84, 0.96, 1.16]),
};

/** The ones whose stride is a leap. */
export const ANTARCTICA_HOPPERS: readonly AntarcticaRigId[] = ['an_snow', 'an_icicle', 'an_seal'];
