/** The target chest's cue: a gold glow breathing round it, an arrow bobbing over it and (the three-hit chest) a dot for each hit taken. */

import Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { LEDGE as L } from './clarity.data';
import { arrowKey, pipKey, rimKey } from './propArt';
import { chestGlow } from './propRules';

export class ChestCue {
  readonly glow: Phaser.GameObjects.Image;
  readonly arrow: Phaser.GameObjects.Image;
  readonly pips: Phaser.GameObjects.Image[] = [];

  /** `pipCount` dots: how many hits it takes (0 for the one-hit dash chest, which has a ring instead of a glow). */
  constructor(
    scene: Phaser.Scene,
    private readonly _pipCount: number,
  ) {
    this.glow = scene.add
      .image(0, 0, rimKey(scene))
      .setDepth(L.depth - 0.05)
      .setTint(COLOUR.sunnyGold)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.arrow = scene.add.image(0, 0, arrowKey(scene)).setDepth(L.depth + 0.2);
    for (let i = 0; i < _pipCount; i++)
      this.pips.push(scene.add.image(0, 0, pipKey(scene)).setDepth(L.depth + 0.2));
  }

  /** Every picture of the cue, for putting in the world and taking out. */
  all(): Phaser.GameObjects.Image[] {
    return [this.glow, this.arrow, ...this.pips];
  }

  hide(): void {
    for (const o of this.all()) o.setVisible(false);
  }

  /** Lays the cue round a chest at (x, y) whose picture is at `chestY`, `h` px tall; `on` when it is to show. */
  update(o: {
    on: boolean;
    x: number;
    y: number;
    chestY: number;
    h: number;
    ms: number;
    hits: number;
    glow: boolean;
  }): void {
    const { x, y, h } = o;
    this.glow
      .setVisible(o.on && o.glow)
      .setPosition(x, y)
      .setScale((BAKED_SCALE * h * L.glow) / 200)
      .setAlpha(chestGlow(o.ms, o.hits));
    const bob = Math.abs(Math.sin(o.ms / 260)) * L.arrowBobPx;
    this.arrow
      .setVisible(o.on && o.hits < Math.max(1, this._pipCount))
      .setPosition(x, o.chestY - h * 0.75 - bob)
      .setScale(BAKED_SCALE * (L.arrowPx / 40));
    this.pips.forEach((p, i) =>
      p
        .setVisible(o.on)
        .setPosition(x + (i - (this._pipCount - 1) / 2) * L.pipPx * 1.5, o.chestY + h * 0.62)
        .setScale(BAKED_SCALE * (L.pipPx / 24))
        .setAlpha(i < o.hits ? 1 : 0.55),
    );
  }
}
