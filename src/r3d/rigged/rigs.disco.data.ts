/** The Disco's ten skeletons (docs/WORLD_DISCO_2026-12-30.md): their names, who wears which, and how each turns and takes a splash. Joined to the shared tables by one spread each. */

import type { CreatureKind } from '../creatures/cast.data';

export const DISCO_RIGS = [
  'd_lava',
  'd_vinyl',
  'd_moth',
  'd_tape',
  'd_mic',
  'd_lizard',
  'd_skate',
  'd_peacock',
  'd_boombox',
  'd_gorilla',
] as const;
export type DiscoRig = (typeof DISCO_RIGS)[number];

const FLYERS: readonly string[] = ['d_moth', 'd_tape'];

/** Each member's own body: `gang_d_lava` wears `d_lava`. */
export const DISCO_RIG_OF: Readonly<Record<string, { readonly rig: DiscoRig; readonly motion: 'fly' | 'ground' }>> =
  Object.fromEntries(
    DISCO_RIGS.map((rig) => [`gang_${rig}`, { rig, motion: FLYERS.includes(rig) ? 'fly' : 'ground' } as const]),
  );

const kind = (hz: number, turn: number, rest: number, wet: CreatureKind['wet']): CreatureKind => ({
  look: 'plain',
  hz,
  turn,
  rest,
  limbs: {},
  wet,
});

/** The flat ones (the record, the tape, the peacock's fan, the hifi) turn less, so their faces stay with the player. */
export const DISCO_RIG_KINDS: Readonly<Record<DiscoRig, CreatureKind>> = {
  d_lava: kind(1.6, 0.7, 0.3, [1, 1, 1.4]),
  d_vinyl: kind(2, 0.55, 0.25, [1, 1.1, 1.5]),
  d_moth: kind(4, 0.7, 0.35, [0.9, 1, 1.3]),
  d_tape: kind(3, 0.55, 0.3, [0.9, 1, 1.3]),
  d_mic: kind(1.2, 0.7, 0.3, [0.9, 1, 1.4]),
  d_lizard: kind(1.8, 0.8, 0.3, [0.9, 1, 1.3]),
  d_skate: kind(1.8, 0.85, 0.35, [0.9, 1, 1.3]),
  d_peacock: kind(1.4, 0.55, 0.25, [0.9, 1, 1.3]),
  d_boombox: kind(1.2, 0.55, 0.25, [0.9, 1, 1.4]),
  d_gorilla: kind(0.9, 0.55, 0.25, [1, 1, 1.4]),
};
