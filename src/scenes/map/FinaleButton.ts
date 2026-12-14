/**
 * The Grand Finale's button on the map: a gold square with a little stage in it (a curtain drawn
 * back on each side, a star on top), drawn once and baked. It breathes while it waits; the first
 * time it appears it pops in with a short fanfare. Tapping it starts the finale show.
 */

import Phaser from 'phaser';

import * as SFX from '../../audio/SFX';
import { drawStarIcon } from '../../ui/icons';
import { addBaked, bakeGraphicsRect } from '../../utils/bake';
import { COLOUR, COLOUR_HEX, shade } from '../../utils/colour';
import { textStyle } from '../../utils/typography';
import { EASE } from '../../utils/tween';
import { FINALE_BUTTON_SIZE } from './mapLayout';

const KEY = 'map-finale-button';
const DEPTH = 21;
const OUTLINE = 5;
const CORNER = 22;
const STAGE_INSET = 15;
const CURTAIN = 0xd9486f;
const STAGE_FLOOR = 0x5a3b7a;
const STAR_RADIUS = 21;
const BREATH_SCALE = 1.06;
const BREATH_MS = 780;
const POP_FROM = 0.2;
const POP_MS = 520;
/** The fanfare: three chimes this far apart, ms. */
const FANFARE_GAP_MS = 170;
/** The label sits this far under the button, px. */
const LABEL_GAP = 4;
const FANFARE_NOTES = [1, 2, 3] as const;

function bake(scene: Phaser.Scene): void {
  const half = FINALE_BUTTON_SIZE / 2;
  bakeGraphicsRect(scene, KEY, half, half, (g) => {
    g.fillStyle(COLOUR.ink, 1);
    g.fillRoundedRect(-half, -half, FINALE_BUTTON_SIZE, FINALE_BUTTON_SIZE, CORNER + OUTLINE);
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.fillRoundedRect(
      -half + OUTLINE,
      -half + OUTLINE,
      FINALE_BUTTON_SIZE - OUTLINE * 2,
      FINALE_BUTTON_SIZE - OUTLINE * 2,
      CORNER,
    );
    // The stage: a dark opening, the curtains drawn back to each side.
    const w = FINALE_BUTTON_SIZE - STAGE_INSET * 2;
    const top = -half + STAGE_INSET + 16;
    const bottom = half - STAGE_INSET;
    g.fillStyle(STAGE_FLOOR, 1);
    g.fillRoundedRect(-w / 2, top, w, bottom - top, 8);
    g.fillStyle(CURTAIN, 1);
    g.fillTriangle(-w / 2, top, -w / 2, bottom, -w / 2 + w * 0.32, top);
    g.fillTriangle(w / 2, top, w / 2, bottom, w / 2 - w * 0.32, top);
    g.fillStyle(shade(CURTAIN, 0.75), 1);
    g.fillTriangle(-w / 2, top, -w / 2 + w * 0.14, bottom, -w / 2, bottom);
    g.fillTriangle(w / 2, top, w / 2 - w * 0.14, bottom, w / 2, bottom);
    g.lineStyle(3, COLOUR.ink, 1);
    g.strokeRoundedRect(-w / 2, top, w, bottom - top, 8);
    // The star on top.
    const starY = -half + STAGE_INSET + 6;
    const star = (radius: number, colour: number): void => {
      g.save();
      g.translateCanvas(0, starY);
      drawStarIcon(g, radius, colour);
      g.restore();
    };
    star(STAR_RADIUS + 4, COLOUR.ink);
    star(STAR_RADIUS, COLOUR.cloud);
  });
}

export class FinaleButton {
  private readonly _image: Phaser.GameObjects.Image;
  private _breath: Phaser.Tweens.Tween | null = null;
  /** The word under the picture, so a child knows what the button is. */
  private readonly _label: Phaser.GameObjects.Text;

  constructor(
    private readonly _scene: Phaser.Scene,
    x: number,
    y: number,
    onClick: () => void,
  ) {
    bake(_scene);
    this._image = addBaked(_scene, KEY).setPosition(x, y).setDepth(DEPTH);
    // A hit area at least as big as the picture: it is 112 px, over the 96 px a finger needs.
    this._image.setInteractive({ useHandCursor: true });
    this._image.on('pointerup', onClick);
    this._image.setVisible(false);
    this._label = _scene.add
      .text(
        x,
        y + FINALE_BUTTON_SIZE / 2 + LABEL_GAP,
        'FINALE',
        textStyle('menuBody', COLOUR_HEX.ink, COLOUR_HEX.cloud),
      )
      .setOrigin(0.5, 0)
      .setDepth(DEPTH);
    _scene.events.on(Phaser.Scenes.Events.UPDATE, this._syncLabel, this);
  }

  /** The label follows the picture: shown, hidden and faded with it. */
  private _syncLabel(): void {
    this._label.setVisible(this._image.visible).setAlpha(this._image.alpha);
  }

  /** The object (for the HUD to fade with the rest and to destroy). */
  get display(): Phaser.GameObjects.Image {
    return this._image;
  }

  /** Shows it, breathing; with `fanfare` it pops in and the chimes play. */
  show(fanfare: boolean): void {
    const scene = this._scene;
    const base = this._image.scaleX;
    this._image.setVisible(true);
    const start = (): void => {
      this._breath = scene.tweens.add({
        targets: this._image,
        scale: base * BREATH_SCALE,
        duration: BREATH_MS,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.InOut',
      });
    };
    if (!fanfare) {
      start();
      return;
    }
    this._image.setScale(base * POP_FROM);
    scene.tweens.add({
      targets: this._image,
      scale: base,
      duration: POP_MS,
      ease: EASE.bouncy,
      onComplete: start,
    });
    FANFARE_NOTES.forEach((note, i) =>
      scene.time.delayedCall(i * FANFARE_GAP_MS, () => SFX.playUpgrade(note)),
    );
  }

  destroy(): void {
    this._scene.events.off(Phaser.Scenes.Events.UPDATE, this._syncLabel, this);
    this._label.destroy();
    this._breath?.stop();
    this._scene.tweens.killTweensOf(this._image);
    this._image.destroy();
  }
}
