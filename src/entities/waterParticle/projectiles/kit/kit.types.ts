/**
 * The parts a themed gun's shot is built from. The forty-eight blasters of the later worlds each
 * fire their own thing (bananas, snowballs, little ghosts, bowling pins), and hand-writing a
 * renderer for each would be forty-eight files, so a shot is a row of data instead: which things
 * fly, how they turn, and what trails behind them (kitShots.data.ts). kitRenderer.ts draws a row.
 */

import type Phaser from 'phaser';

/** What one thing is drawn with: about (0, 0), nose toward +x, `r` px from centre to edge. */
export interface ThingCtx {
  readonly g: Phaser.GameObjects.Graphics;
  readonly r: number;
  readonly colour: number;
  readonly accent: number;
  /** The shot's launch number, so a thing keeps its own look for its whole flight. */
  readonly seq: number;
  readonly time: number;
}

/** Draws one thing. */
export type Thing = (ctx: ThingCtx) => void;

/** How a thing turns as it flies: nose first, end over end, upright, or swaying from side to side. */
export type Motion = 'nose' | 'tumble' | 'upright' | 'sway';

/** What is drawn along the stream behind the things. */
export type Trail =
  | 'none'
  | 'ribbon'
  | 'wave'
  | 'dots'
  | 'sparkles'
  | 'bubbles'
  | 'fire'
  | 'dust'
  | 'rings';

/** The bits of the reveal's muzzle burst, and the pieces thrown where a shot lands. */
export type KitMuzzle = 'drop' | 'bubble' | 'blob' | 'jag' | 'flame' | 'star' | 'shard' | 'band';
export type KitImpact = 'circle' | 'ring' | 'spark' | 'triangle' | 'star';

/** One themed gun's shot. */
export interface KitShot<Name extends string = string> {
  /** The things that fly, in the order they leave the gun (it cycles). */
  readonly things: readonly Name[];
  /** Every how-many-th shot in flight is drawn as a thing: 2 is a dense spray, 5 slow and heavy. */
  readonly every: number;
  /** A thing's size as a multiple of the gun's shot size. */
  readonly scale: number;
  readonly motion: Motion;
  readonly trail: Trail;
  /** Colours the things cycle through, in place of the gun's own main colour. */
  readonly palette?: readonly number[];
  readonly muzzle: KitMuzzle;
  readonly impact: KitImpact;
  /** A soft flash under the impact, px: for the grandest guns. */
  readonly flash?: number;
}
