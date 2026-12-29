/** Builds the goal bar for a scene (null when its switch is off). */

import { saveManager } from '../../../systems/SaveManager';
import type { ScenePieces } from '../sceneHosts';
import { isFirstLaunch } from '../resume';
import { goalbarActive } from './goalbarActive';
import { GoalBar } from './GoalBar';

export function makeGoalBar(p: ScenePieces): GoalBar | null {
  return goalbarActive() ? new GoalBar(p, isFirstLaunch(saveManager.load())) : null;
}
