/** Which launchers have a true 3D model (`public/r3d/models/<id>.glb`, built by `tools/r3d/build-models.mjs`), and the one fact the file cannot say. */

import type { LauncherId } from '../../scenes/carnival/launchers/launcher.types';

export interface ModelRow {
  /** The archetype this launcher is the first of. */
  readonly archetype: LauncherId;
  /** True for a sling whose arms the band may draw in (`toonMaterial({ flex })`); a hoop, a bow or a horn must stay stiff. */
  readonly flexes: boolean;
}

export const LAUNCHER_MODELS = {
  shark_soaker: { archetype: 'bomb', flexes: true },
  bubble_blitz: { archetype: 'rapid', flexes: false },
  squirter: { archetype: 'triple', flexes: true },
  slime_slinger: { archetype: 'puddle', flexes: false },
  penguin_popper: { archetype: 'lobber', flexes: false },
  splashjr: { archetype: 'bouncer', flexes: false },
  paper_plane_launcher: { archetype: 'piercer', flexes: false },
  hydro_blaster: { archetype: 'wide', flexes: false },
} as const satisfies Readonly<Record<string, ModelRow>>;

export type ModelId = keyof typeof LAUNCHER_MODELS;

/** Relative, as every asset is: Poki and the play-test site both serve the game from a folder. */
export const modelPath = (id: ModelId): string => `r3d/models/${id}.glb`;
