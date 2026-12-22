/** Whether things that wander in on their own (swoopers, the Great Gong) must hold off or leave. */

import type { WaveDirector } from '../waveDirector';
import { betweenWaves } from './waveWashRules';

/** True for the boss or the cage's finale, or while the wall is being washed and left empty between two waves. */
export function railsRetreat(director: WaveDirector, cageActive: boolean): boolean {
  return director.approaching || cageActive || betweenWaves(director.phase, director.stage.phase);
}
