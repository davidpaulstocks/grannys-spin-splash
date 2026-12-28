/**
 * One rule for both canvases (pure, unit-tested). The play plane is z = 0 and there one three.js unit is
 * one logical pixel, so a logic point (x, y) is (x - centre, centre - y, 0) and lands on the same screen
 * pixel in both. Anything nearer the eye has z above 0: `toSpace` gives the point at a depth that still
 * shows on a wanted pixel, `toLogic` the pixel a point shows on.
 */

import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../utils/view';
import { LENS } from './r3d.data';

export interface P2 {
  readonly x: number;
  readonly y: number;
}

export interface P3 extends P2 {
  readonly z: number;
}

/** The middle of every view, logical px. */
export const MID: P2 = { x: DESIGN_WIDTH / 2, y: DESIGN_HEIGHT / 2 };

/** What Phaser's camera shows: the logic point in the middle, its zoom beyond the plain fit, its turn (clockwise on screen). */
export interface CamView {
  readonly midX: number;
  readonly midY: number;
  readonly zoom: number;
  readonly roll: number;
}

const RAD = Math.PI / 180;

/** How far the eye stands from the play plane so that a view `viewHeight` px tall fills the lens. */
export function eyeDistance(viewHeight: number): number {
  return viewHeight / 2 / Math.tan((LENS.fovDeg / 2) * RAD);
}

/** The lens (degrees, upright) that keeps the play plane exactly in place from an eye `distance` away. */
export function fovAt(viewHeight: number, distance: number): number {
  return (2 * Math.atan(viewHeight / 2 / distance)) / RAD;
}

/** The point at depth `z` that shows on logic point `p`, for a neutral eye `d` away. */
export function toSpace(p: P2, z: number, d: number): P3 {
  const k = (d - z) / d;
  return { x: (p.x - MID.x) * k, y: (MID.y - p.y) * k, z };
}

/** The logic point that `p` shows on, for a neutral eye `d` away. */
export function toLogic(p: P3, d: number): P2 {
  const k = d / (d - p.z);
  return { x: MID.x + p.x * k, y: MID.y - p.y * k };
}

/** How many logical px one unit at depth `z` spans. */
export function spanAt(z: number, d: number): number {
  return d / (d - z);
}

/** Where Phaser's camera `c` shows logic point `p`, in logical px from the screen's middle. */
export function onScreen(p: P2, c: CamView): P2 {
  const dx = p.x - c.midX;
  const dy = p.y - c.midY;
  const cos = Math.cos(c.roll) * c.zoom;
  const sin = Math.sin(c.roll) * c.zoom;
  return { x: dx * cos - dy * sin, y: dx * sin + dy * cos };
}
