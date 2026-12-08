/**
 * The Grand Finale's stage dressing: the Garden's painting in full colour under a dusk tint (a
 * multiplied wash across the screen) with a few baked spotlight shafts from the top that sway
 * slowly. Nothing here is a live Graphics object: the shaft is one baked texture, the wash one
 * rectangle, and the sway is a tween on a few images.
 */

import Phaser from 'phaser';

import { addBaked, BAKED_SCALE, bakeGraphicsRect } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { COVER_HEIGHT, COVER_LEFT, COVER_TOP, COVER_WIDTH, view } from '../../utils/view';

/** Above the backdrop (-100), under the wall and the light show. */
const WASH_DEPTH = -90;
const SHAFT_DEPTH = -80;
/** Dusk: a soft violet that multiplies the painting down to evening. */
const DUSK = 0x8b86c4;
const SHAFT_KEY = 'finale-spotlight-shaft';
/** A shaft is drawn this long and this wide at its foot, px (half), and scaled to the stage. */
const SHAFT = { length: 760, halfWidth: 150 } as const;
const SHAFT_ALPHAS = [0.1, 0.1, 0.12] as const;
/** The spotlights: how many, their tints, how far each swings and how long a swing takes. */
const SPOTLIGHTS = {
  count: 5,
  tints: [0xfff1b8, 0xffc2e0, 0xb8e4ff, 0xffe49a, 0xd9c2ff],
  swingDegrees: 7,
  swingMs: 3600,
  lengthShare: 0.95,
} as const;

export class FinaleStage {
  private readonly _parts: Phaser.GameObjects.GameObject[] = [];

  constructor(private readonly _scene: Phaser.Scene) {
    bakeGraphicsRect(_scene, SHAFT_KEY, SHAFT.halfWidth, SHAFT.length / 2, (g) => {
      // A shaft pointing down: narrow at the top, wide at the foot, three nested layers.
      SHAFT_ALPHAS.forEach((alpha, i) => {
        const inset = 1 - i * 0.3;
        g.fillStyle(i === SHAFT_ALPHAS.length - 1 ? COLOUR.cloud : 0xffffff, alpha);
        g.fillTriangle(
          0,
          -SHAFT.length / 2,
          -SHAFT.halfWidth * inset,
          SHAFT.length / 2,
          SHAFT.halfWidth * inset,
          SHAFT.length / 2,
        );
      });
    });
    const wash = _scene.add
      .rectangle(COVER_LEFT, COVER_TOP, COVER_WIDTH, COVER_HEIGHT, DUSK, 1)
      .setOrigin(0)
      .setDepth(WASH_DEPTH)
      .setBlendMode(Phaser.BlendModes.MULTIPLY);
    this._parts.push(wash);
    const width = view.right - view.left;
    // addBaked sets the baked scale; the stage's size is what the shaft is fitted to.
    const scale = (BAKED_SCALE * (view.height * SPOTLIGHTS.lengthShare)) / SHAFT.length;
    for (let i = 0; i < SPOTLIGHTS.count; i++) {
      const x = view.left + (width * (i + 0.5)) / SPOTLIGHTS.count;
      const shaft = addBaked(_scene, SHAFT_KEY)
        .setOrigin(0.5, 0)
        .setPosition(x, view.top)
        .setScale(scale)
        .setTint(SPOTLIGHTS.tints[i % SPOTLIGHTS.tints.length] ?? 0xffffff)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(SHAFT_DEPTH)
        .setAngle(i % 2 === 0 ? -SPOTLIGHTS.swingDegrees : SPOTLIGHTS.swingDegrees);
      _scene.tweens.add({
        targets: shaft,
        angle: i % 2 === 0 ? SPOTLIGHTS.swingDegrees : -SPOTLIGHTS.swingDegrees,
        duration: SPOTLIGHTS.swingMs + i * 300,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.InOut',
      });
      this._parts.push(shaft);
    }
  }

  destroy(): void {
    for (const part of this._parts) {
      this._scene.tweens.killTweensOf(part);
      part.destroy();
    }
    this._parts.length = 0;
    if (this._scene.textures.exists(SHAFT_KEY)) this._scene.textures.remove(SHAFT_KEY);
  }
}
