/** What the preview line tells the joined marker each frame (its bomb arc and what is locked), and whether the marker has taken over the arc's beads. */

import type { LockTarget } from '../controls/lock/lockRules';
import type { Pt } from './aim2Rules';

export const aimFeed: {
  points: readonly Pt[];
  end: Pt;
  locks: readonly LockTarget[];
  /** True while the joined marker draws the arc itself, so the preview line leaves its beads off. */
  owns: boolean;
} = { points: [], end: { x: 0, y: 0 }, locks: [], owns: false };
