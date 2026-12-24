/** The pool of bolts a launcher throws: made once for the scene and reused for every shot. */

import type Phaser from 'phaser';

import { BOLT_CAP } from '../carnival.data';
import { WATER_ART } from '../water/waterTextures';
import type { Bolt } from './fire.types';

/** A bolt's own picture is drawn over the creatures and under the HUD. */
const BOLT_DEPTH = 45;

/** `BOLT_CAP` bolts at rest, each with its picture hidden. */
export function makeBolts(scene: Phaser.Scene): Bolt[] {
  return Array.from({ length: BOLT_CAP }, () => ({
    img: scene.add.image(0, 0, WATER_ART.bomb).setDepth(BOLT_DEPTH).setVisible(false),
    alive: false,
    x: 0,
    y: 0,
    prevX: 0,
    prevY: 0,
    angle: 0,
    left: 0,
    size: 1,
    pierce: 0,
    ricochets: 0,
    tier: 0,
    perfect: false,
    fixed: false,
    press: false,
    cageOnly: false,
    hits: new Set<number>(),
  }));
}
