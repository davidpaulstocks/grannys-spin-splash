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
const BADGE = { half: 44, outline: 6 } as const;
const AURA_KEY = 'menace-aura';
const RING_KEY = 'menace-ring';
/** The red glow behind a creature and the target ring round it (owner, 2026-12-14: make them obviously enemies to get rid of). */
const AURA = { radius: 128, alphaLow: 0.3, alphaHigh: 0.62, ms: 380, depth: 119 } as const;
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

/** Bakes a soft red glow (stacked discs) and a thick red target ring. */
function bakeAura(scene: Phaser.Scene): void {
  bakeGraphics(scene, AURA_KEY, AURA.radius, (g) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle(COLOUR.danger, 0.1);
      g.fillCircle(0, 0, AURA.radius * (1 - i / 8));
    }
  });
  bakeGraphics(scene, RING_KEY, AURA.radius, (g) => {
    g.lineStyle(10, COLOUR.ink, 1);
    g.strokeCircle(0, 0, AURA.radius - 8);
    g.lineStyle(6, COLOUR.danger, 1);
    g.strokeCircle(0, 0, AURA.radius - 8);
  });
}

export class MenaceTag {
  private readonly _aura: Phaser.GameObjects.Image;
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _badge: Phaser.GameObjects.Image;
  private readonly _pile: Phaser.GameObjects.Text;

  constructor(
    private readonly _scene: Phaser.Scene,
    x: number,
    y: number,
  ) {
    bakeBadge(_scene);
    bakeAura(_scene);
    this._aura = _scene.add.image(x, y, AURA_KEY).setScale(BAKED_SCALE).setDepth(AURA.depth);
    this._ring = _scene.add
      .image(x, y, RING_KEY)
      .setScale(BAKED_SCALE * 0.8)
      .setDepth(AURA.depth);
    _scene.tweens.add({
      targets: this._aura,
      alpha: { from: AURA.alphaLow, to: AURA.alphaHigh },
      duration: AURA.ms,
      yoyo: true,
      repeat: -1,
    });
    _scene.tweens.add({
      targets: this._ring,
      scale: { from: BAKED_SCALE * 0.7, to: BAKED_SCALE * 0.88 },
      duration: AURA.ms,
      yoyo: true,
      repeat: -1,
    });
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
  follow(x: number, y: number, centreY: number): void {
    const top = view.top + PILE.lift + TOP_ROOM_PX;
    const at = Math.max(y, top);
    this._aura.setPosition(x, centreY);
    this._ring.setPosition(x, centreY);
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
    this._scene.tweens.killTweensOf([this._badge, this._pile, this._aura, this._ring]);
    this._aura.destroy();
    this._ring.destroy();
    this._badge.destroy();
    this._pile.destroy();
  }
}
