/** Builds the show's helpers: the rescued bandleaders, standing where the rescued row puts them. */

import type Phaser from 'phaser';

import { GAME_WIDTH, LOW_POWER } from '../../../config';
import type { Spinner } from '../../../entities/spinner/Spinner';
import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { helpersStarted } from '../../../systems/funnel';
import { view } from '../../../utils/view';
import { leaderSpot, wallBottomFor } from '../leaderRules';
import { freedOthers } from '../row/buildRow';
import { ROW, rowLayout } from '../row/rescuedRules';
import { helperCount } from './helperRules';
import { ShowHelpers } from './ShowHelpers';

/** The helpers for the show of `worldId`; none in the Garden, the Grand Finale or with nobody rescued yet. */
export function buildHelpers(
  scene: Phaser.Scene,
  worldId: string,
  celebration: boolean,
  spinners: () => readonly Spinner[],
  concert?: {
    readonly count: number;
    readonly intervalMs: () => number;
    readonly active?: () => number;
  },
): ShowHelpers {
  const index = MAP_PLACES.findIndex((p) => p.id === worldId);
  const n = celebration ? 0 : (concert?.count ?? helperCount(index, freedOthers(worldId).length));
  const layout = rowLayout(
    {
      grannyX: GAME_WIDTH / 2,
      viewRight: view.right,
      portrait: view.portrait,
      lowPower: LOW_POWER,
    },
    n,
  );
  const y = leaderSpot(wallBottomFor(worldId)).footY - ROW.height / 2;
  const spots = layout.slots.slice(0, n).map((x) => ({ x, y }));
  const helpers = new ShowHelpers({
    scene,
    spinners,
    spots,
    held: (s) => s.silenced || s.dried,
    ...(concert ? { intervalMs: concert.intervalMs } : {}),
    ...(concert?.active ? { active: concert.active } : {}),
  });
  if (!celebration) helpersStarted(helpers.count);
  scene.events.once('shutdown', () => helpers.destroy());
  return helpers;
}
