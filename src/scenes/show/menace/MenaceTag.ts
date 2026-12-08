/**
 * The danger badge over a creature that is harming the band (a red triangle with an exclamation
 * mark, baked once, pulsing) and the count of coins it holds, which grows each time it takes some.
 * No emoji and no words: a mark and a number.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { formatCount } from '../../../utils/formatCount';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';

const BADGE_KEY = 'menace-badge';
const BADGE = { half: 34, outline: 5 } as const;
/** Above the visitors (depth 120), so a blocker's big picture never hides it. */
const BADGE_DEPTH = 130;
/** The badge pulses between 1 and this scale, ms a beat. */
const PULSE = { scale: 1.18, ms: 280 } as const;
/** The tag keeps this far under the top of the view, so it is never cut off, px. */
const TOP_ROOM_PX = 24;
/** The count sits this far above the badge's middle, px, and pops to this scale on each take. */
const PILE = { lift: 46, pop: 1.4, popMs: 150 } as const;

/** Draws the badge: an Ink-outlined red triangle with a Cloud exclamation mark. */
function bakeBadge(scene: Phaser.Scene): void {
  bakeGraphics(scene, BADGE_KEY, BADGE.half + BADGE.outline, (g) => {
    const h = BADGE.half;
    const tri = (pad: number): [number, number, number, number, number, number] => [
      0,
      -h - pad,
      h + pad,
      h * 0.8 + pad,
      -h - pad,
      h * 0.8 + pad,
    ];
    g.fillStyle(COLOUR.ink, 1);
    g.fillTriangle(...tri(BADGE.outline));
    g.fillStyle(COLOUR.danger, 1);
    g.fillTriangle(...tri(0));
    g.fillStyle(COLOUR.cloud, 1);
    g.fillRoundedRect(-4.5, -h * 0.45, 9, h * 0.75, 4);
    g.fillCircle(0, h * 0.52, 5.5);
  });
}

export class MenaceTag {
  private readonly _badge: Phaser.GameObjects.Image;
  private readonly _pile: Phaser.GameObjects.Text;

  constructor(
    private readonly _scene: Phaser.Scene,
    x: number,
    y: number,
  ) {
    bakeBadge(_scene);
    this._badge = _scene.add.image(x, y, BADGE_KEY).setScale(BAKED_SCALE).setDepth(BADGE_DEPTH);
    this._pile = _scene.add
      .text(x, y - PILE.lift, '', textStyle('displayM', COLOUR_HEX.danger, COLOUR_HEX.ink))
      .setOrigin(0.5)
      .setDepth(BADGE_DEPTH)
      .setVisible(false);
    _scene.tweens.add({
      targets: this._badge,
      scale: BAKED_SCALE * PULSE.scale,
      duration: PULSE.ms,
      yoyo: true,
      repeat: -1,
    });
  }

  /** Moves the tag to stand over (x, y). */
  follow(x: number, y: number): void {
    const top = view.top + PILE.lift + TOP_ROOM_PX;
    const at = Math.max(y, top);
    this._badge.setPosition(x, at);
    this._pile.setPosition(x, at - PILE.lift);
  }

  /** Shows what the creature holds now, with a pop. */
  setPile(held: number): void {
    this._pile.setText(`-${formatCount(held)}`).setVisible(held > 0);
    this._scene.tweens.add({
      targets: this._pile,
      scale: { from: PILE.pop, to: 1 },
      duration: PILE.popMs,
    });
  }

  destroy(): void {
    this._scene.tweens.killTweensOf([this._badge, this._pile]);
    this._badge.destroy();
    this._pile.destroy();
  }
}
