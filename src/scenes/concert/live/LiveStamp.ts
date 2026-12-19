/**
 * The stamp over the freed place's last frame: a medal slams in, "GARDEN COMPLETE!" and the coins
 * the place paid, a handful of confetti. About a second; it never waits for a tap, and clears with
 * the frozen frame as the next place dissolves in. (The map ride's own beat is `PlaceCompleteBeat`.)
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { playUpgrade } from '../../../audio/SFX';
import { WORLD_DEFS } from '../../../entities/world/world.data';
import { addBaked, BAKED_SCALE } from '../../../utils/bake';
import { COLOUR_HEX } from '../../../utils/colour';
import { EASE } from '../../../utils/tween';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import { BEAT, SIZE } from '../complete/complete.data';
import { COMPLETE_ART, bakeCompleteArt } from '../complete/completeArt';
import { PLACE_TOTAL, medalColourName } from '../complete/completeRules';
import { formatCount } from '../../../utils/formatCount';
import { STAMP } from './live.data';

const CONFETTI_REACH = 260;
const CONFETTI_MS = 900;

export class LiveStamp {
  private readonly _parts: Phaser.GameObjects.GameObject[] = [];

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _n: number,
    private readonly _placeId: string,
    private readonly _coins: number,
  ) {
    bakeCompleteArt(_scene);
  }

  /** Slams the stamp in. */
  play(): void {
    const scene = this._scene;
    const x = view.centreX;
    const y = view.top + view.height * STAMP.medalY;
    const colour = medalColourName(this._n);
    const shown = SIZE.medalShown / (SIZE.medalHalf * 2);
    const medal = addBaked(scene, COMPLETE_ART.medal(colour))
      .setScale(BAKED_SCALE * shown)
      .setPosition(x, y - BEAT.slamFrom)
      .setAlpha(0)
      .setDepth(STAMP.depth + 2);
    this._parts.push(medal);
    scene.tweens.add({
      targets: medal,
      y,
      alpha: 1,
      duration: BEAT.slamMs,
      ease: EASE.bouncy,
      onComplete: () => {
        scene.cameras.main.shake(140, 0.004);
        playUpgrade(2);
        audioOrchestra.accent('full');
        this._confetti(x, y);
      },
    });
    audioOrchestra.accent('cheer');
    const name = WORLD_DEFS.find((w) => w.id === this._placeId)?.name ?? '';
    const words =
      this._n >= PLACE_TOTAL ? `ALL ${PLACE_TOTAL} COMPLETE!` : `${name.toUpperCase()} COMPLETE!`;
    const banner = scene.add
      .text(
        x,
        y + SIZE.medalShown / 2 + STAMP.bannerGap,
        words,
        textStyle('displayL', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink),
      )
      .setOrigin(0.5)
      .setDepth(STAMP.depth + 1);
    const fit = Math.min(1, (view.width * STAMP.fitShare) / banner.width);
    this._pop(banner, fit);
    this._parts.push(banner);
    if (this._coins > 0) {
      const coins = scene.add
        .text(
          x,
          banner.y + STAMP.coinGap,
          `+${formatCount(this._coins)}`,
          textStyle('displayM', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink),
        )
        .setOrigin(0.5)
        .setDepth(STAMP.depth + 1);
      this._pop(coins, 1);
      this._parts.push(coins);
    }
  }

  /** Fades every part of the stamp out. */
  fadeOut(ms: number): void {
    this._scene.tweens.add({ targets: this._parts, alpha: 0, duration: ms });
  }

  /** Removes the stamp. */
  destroy(): void {
    for (const part of this._parts) part.destroy();
    this._parts.length = 0;
  }

  private _pop(target: Phaser.GameObjects.Text, to: number): void {
    target.setScale(0);
    this._scene.tweens.add({
      targets: target,
      scale: to,
      duration: STAMP.popMs,
      ease: EASE.bouncy,
    });
  }

  private _confetti(x: number, y: number): void {
    const scene = this._scene;
    const key = COMPLETE_ART.confetti(medalColourName(this._n));
    for (let i = 0; i < STAMP.sparks; i++) {
      const a = (i / STAMP.sparks) * Math.PI * 2;
      const piece = addBaked(scene, key)
        .setPosition(x, y)
        .setDepth(STAMP.depth + 1);
      this._parts.push(piece);
      scene.tweens.add({
        targets: piece,
        x: x + Math.cos(a) * CONFETTI_REACH,
        y: y + Math.sin(a) * CONFETTI_REACH * 0.7 + 60,
        rotation: a * 2,
        alpha: 0,
        duration: CONFETTI_MS,
        ease: 'Quad.Out',
        onComplete: () => piece.destroy(),
      });
    }
  }
}
