/**
 * The bandleader beside the stage (pure, so it is unit-tested): where it stands, how much colour it
 * has, and how it bobs on the beat. It stands to the left of Granny on the strip between the wall
 * and the wetness bar, never over the wall, the HUD, the bar or Granny, sideways or upright.
 */

import { view } from '../../utils/view';
import { WORLD_DEFS } from '../../entities/world/world.data';
import { LATER_WALL_AREA } from '../../entities/world/laterWorlds.data';
import { gigWallArea } from '../game/gigLayout';
import { cageSize } from './cageRules';
import { showLayout } from './showLayout';
import { ACT_COUNT } from './showRules';

/** The bandleader's height, logical px, when there is room for it. */
export const LEADER_HEIGHT = 150;
/** The least height it is squeezed to where a world's wall comes low. */
export const LEADER_MIN_HEIGHT = 100;
/** How far left of Granny's middle the leader stands, px. */
export const LEADER_OFFSET_X = 250;
/** Upright it stands out beyond the barrel rig's wrists (the rig hid the cage at 140), clear of the buy buttons. */
export const LEADER_OFFSET_X_UPRIGHT = 215;
/** The gap kept above the wetness bar and below the wall, px. */
const LEADER_GAP = 4;
/** The most a leader hops up on a beat, px. */
export const LEADER_BOB_PX = 7;
/** How long a colour change between acts takes, ms. */
export const LEADER_FADE_MS = 700;

/** Where the leader stands: its feet and its height. */
export interface LeaderSpot {
  readonly x: number;
  readonly footY: number;
  readonly height: number;
  /** The cage it is locked in stands on the same feet line, this wide and tall. */
  readonly cageWidth: number;
  readonly cageHeight: number;
}

/** The bottom edge of the wall in the show of `worldId`, as it is laid out on this screen. */
export function wallBottomFor(worldId: string): number {
  const world = WORLD_DEFS.find((w) => w.id === worldId);
  if (!world) return 0;
  const area = gigWallArea(world.wallArea ?? LATER_WALL_AREA);
  return area.y + area.height;
}

/** Where the leader of a place whose wall ends at `wallBottom` stands on this screen. */
export function leaderSpot(wallBottom: number): LeaderSpot {
  const footY = showLayout().bar.y - LEADER_GAP;
  const room = footY - wallBottom - LEADER_GAP;
  const height = Math.max(LEADER_MIN_HEIGHT, Math.min(LEADER_HEIGHT, room));
  const cage = cageSize(room, LEADER_MIN_HEIGHT);
  return {
    x: view.centreX - (view.portrait ? LEADER_OFFSET_X_UPRIGHT : LEADER_OFFSET_X),
    footY,
    height,
    cageWidth: cage.width,
    cageHeight: cage.height,
  };
}

/**
 * How much colour a caged leader has before any act is won. A wholly pale sketch behind grey bars
 * was hard to see at all (seen in the first check picture), and a child must spot who needs
 * rescuing at a glance, so the captive starts half in colour.
 */
export const CAGED_COLOUR_SHARE = 0.5;

/** The share of the leader's colour after `actsDone` acts: from the caged share up to all of it; all of it when the place is restored. */
export function colourShare(actsDone: number, restoredBefore: boolean): number {
  if (restoredBefore) return 1;
  const won = Math.min(1, Math.max(0, actsDone) / ACT_COUNT);
  return CAGED_COLOUR_SHARE + (1 - CAGED_COLOUR_SHARE) * won;
}

/** How high the leader is lifted at a point in the beat (0 to 1): a bounce that lands on the beat. */
export function bobLift(beatPhase: number): number {
  const phase = ((beatPhase % 1) + 1) % 1;
  return LEADER_BOB_PX * Math.abs(Math.cos(phase * Math.PI));
}
