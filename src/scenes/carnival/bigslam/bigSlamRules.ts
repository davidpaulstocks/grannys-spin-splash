/** Big slam as pure rules (no Phaser, unit-tested): how many splashes a big thing takes, and its shove. */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { BIG_SLAM, BIG_SLAM_ON, BIG_SLAM_PARAM } from './bigSlam.data';

/** Whether big slam is on (the switch, and `?bigslam=0` where test links work). */
export function bigSlamOn(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
): boolean {
  return BIG_SLAM_ON && !(links && new URLSearchParams(search).get(BIG_SLAM_PARAM) === '0');
}

/**
 * The splashes a big surprise takes, 2 or 3: a roll between the range picks the base, and a strong
 * blaster (`cut` 1 or more) takes one off, never below the floor.
 */
export function surpriseHits(r: number, cut: number): number {
  const [lo, hi] = BIG_SLAM.surpriseHits;
  const base = Math.round(lo + (hi - lo) * Math.min(1, Math.max(0, r)));
  return Math.max(BIG_SLAM.floor, base - Math.max(0, Math.floor(cut)));
}

/** A giant's splashes: `n` as the hit cap gave it, held to `giantMax` less the blaster's cut; a one-hit thing stays one. */
export function giantHits(n: number, cut: number): number {
  if (n <= 1) return n;
  const top = BIG_SLAM.giantMax - Math.max(0, Math.floor(cut));
  return Math.max(BIG_SLAM.floor, Math.min(n, top));
}

/** The progress a splash shoves a big surprise forward (as a negative "knocked back"). */
export const shoveFor = (role: 'bounce' | 'block'): number =>
  role === 'bounce' ? BIG_SLAM.shove.bounce : BIG_SLAM.shove.block;
