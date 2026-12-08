/**
 * Where the end card's buttons lead after a show: on the map flow, play goes to the map (which
 * shows what the show passed and opened) when the place is passed and straight back into the
 * same place when it is not (an "Almost!"); home is the map. Without the map flow (`?dry=0`), play goes to
 * the next place's show and home to the old Home screen.
 */

import { WORLD_DEFS } from '../../entities/world/world.data';
import type { MapSceneData } from '../../types/sceneData';
import { nextPlaceId } from './showRules';

/** What the routes need to know about the show that has just ended. */
export interface EndRouteConfig {
  /** Leaves for another scene. */
  readonly goTo: (key: string, worldId?: string, data?: MapSceneData) => void;
  readonly worldId: string;
  /** The acts completed, 0 to 3. */
  readonly stars: number;
  /** The place is passed (by this show or before): the map moves on. Otherwise play replays the place. */
  readonly passed: boolean;
  /** What this show added to the place's stars, whether it restored the place and which place it opened. */
  readonly newStars: number;
  readonly restored: boolean;
  readonly opened: string | null;
  /** The map flow is on. */
  readonly dry: boolean;
}

/** The end card's play and home actions. */
export function endRoutes(c: EndRouteConfig): { onPlay: () => void; onHome: () => void } {
  return {
    onPlay: () => {
      if (!c.dry) {
        c.goTo(
          'ShowScene',
          nextPlaceId(
            WORLD_DEFS.map((w) => w.id),
            c.worldId,
            c.stars,
          ),
        );
      } else if (c.passed) {
        // The map shows what this show restored and opened, then sends the player on.
        c.goTo('MapScene', undefined, {
          fromShow: true,
          playedId: c.worldId,
          newStars: c.newStars,
          ...((c.restored && c.passed) || c.opened ? { restoredId: c.worldId } : {}),
          ...(c.opened ? { openedId: c.opened } : {}),
        });
      } else {
        c.goTo('ShowScene', c.worldId);
      }
    },
    onHome: () => c.goTo(c.dry ? 'MapScene' : 'HomeScene'),
  };
}
