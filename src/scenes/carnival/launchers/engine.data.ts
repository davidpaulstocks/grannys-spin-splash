/**
 * The ten engines as data (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 3.3, item E2's table):
 * how each charges and lets go. Starting values for tuning. Not yet read by play: the pull, the tether
 * and the release still come from the payload (`launcher.data.ts`) for every launcher, so default play
 * is unchanged until E2 wires these in behind an arm.
 */

import type { EngineId } from './catalog.types';

/** What is drawn between the prongs or on the arm while charging. */
export type TetherKind = 'elastic' | 'double' | 'string' | 'rope' | 'none';

export interface EngineSpec {
  /** Scales the pull's length, and the time to fill a full pull, ms. */
  readonly pullScale: number;
  readonly drawMs: number;
  readonly tether: TetherKind;
  /** The camera knock on release, 0 to 7 (all skipped on a slow phone). */
  readonly camera: number;
  /** The auto-fire beat, ms. */
  readonly beatMs: number;
  /** How far the rig kicks back on release, px. */
  readonly kickPx: number;
}

export const ENGINES: Readonly<Record<EngineId, EngineSpec>> = {
  sling: { pullScale: 0.8, drawMs: 0, tether: 'elastic', camera: 1, beatMs: 400, kickPx: 44 },
  wrist: { pullScale: 0.9, drawMs: 80, tether: 'double', camera: 2, beatMs: 440, kickPx: 52 },
  crossbow: { pullScale: 0.85, drawMs: 140, tether: 'string', camera: 2, beatMs: 380, kickPx: 12 },
  spring: { pullScale: 0.8, drawMs: 0, tether: 'none', camera: 2, beatMs: 420, kickPx: 0 },
  pump: { pullScale: 1.0, drawMs: 250, tether: 'none', camera: 3, beatMs: 520, kickPx: 18 },
  ballista: { pullScale: 1.1, drawMs: 300, tether: 'rope', camera: 3, beatMs: 600, kickPx: 10 },
  catapult: { pullScale: 1.1, drawMs: 400, tether: 'none', camera: 4, beatMs: 680, kickPx: 20 },
  cannon: { pullScale: 1.05, drawMs: 350, tether: 'none', camera: 5, beatMs: 760, kickPx: 40 },
  trebuchet: { pullScale: 1.2, drawMs: 650, tether: 'none', camera: 6, beatMs: 950, kickPx: 0 },
  colossus: { pullScale: 1.2, drawMs: 700, tether: 'none', camera: 7, beatMs: 1100, kickPx: 0 },
};
