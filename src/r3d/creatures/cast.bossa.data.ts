/** The Kitchen's and the Workshop's villains as the stage holds them (docs/BOSS3D_A_2026-12-30.md). Their clips do the acting, so the stage itself hardly sways them; their files are their skeletons' (`rigged/boss/boss3d.data.ts`). */

import type { CreatureKind } from './cast.data';
import { BOSSLOOK } from './bossLook.data';

const villain = (turn: number, wet: CreatureKind['wet']): CreatureKind => ({
  look: 'plain',
  hz: 0.5,
  turn,
  rest: 0.14,
  limbs: {},
  wet,
  // He is soaked, not in the dark: most of his own colours stay, and the stars round his head stay gold.
  dye: 0.3,
  ink: BOSSLOOK.ink,
  idle: { nod: 0.008, sway: 0.012, rise: 0 },
});

export const BOSS_CREATURES = {
  chef: villain(0.34, [0.85, 0.95, 1.2]),
  rivet: villain(0.3, [0.85, 0.95, 1.2]),
} satisfies Readonly<Record<string, CreatureKind>>;
