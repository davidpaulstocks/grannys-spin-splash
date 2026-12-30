/** The Funfair's own modelled cast (`dodgem`; the chattering teeth, windup mouse, rubber chicken and plug imp it shares with other places are those places' models: one model a picture). */

import type { CreatureKind } from './cast.data';

export const FUNFAIR_CREATURES = {
  dodgem: {
    look: 'plain',
    hz: 1.2,
    turn: 0.55,
    rest: 0.3,
    limbs: { pole: { axis: 'z', swing: 0.14 } },
    wet: [0.95, 1.05, 1.15],
  },
} as const satisfies Readonly<Record<string, CreatureKind>>;
