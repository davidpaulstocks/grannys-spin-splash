/**
 * The "take me back" button: a round compass whose gold needle points toward the next place to
 * play, shown whenever that place is off the screen. Pressing it brings Granny back to the place
 * (the controller does that). Drawn once and baked; 112 px across, over the 96 a finger needs.
 */

import Phaser from 'phaser';

import { BAKED_SCALE, addBaked, bakeGraphics } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { EASE } from '../../utils/tween';

/** The button's diameter, logical px. */
export const BACK_BUTTON_SIZE = 112;
const DISK_KEY = 'map-back-disk';
const NEEDLE_KEY = 'map-back-needle';
const DEPTH = 21;
const RING_PX = 6;
const NEEDLE_LENGTH = 40;
const NEEDLE_HALF_WIDTH = 15;
const FADE_MS = 200;
const BREATH_SCALE = 1.08;
const BREATH_MS = 620;
const POP_FROM = 0.3;

function bake(scene: Phaser.Scene): void {
  const half = BACK_BUTTON_SIZE / 2;
  bakeGraphics(scene, DISK_KEY, half, (g) => {
    g.fillStyle(COLOUR.ink, 1);
    g.fillCircle(0, 0, half);
    g.fillStyle(COLOUR.cloud, 1);
    g.fillCircle(0, 0, half - RING_PX);
    g.lineStyle(3, COLOUR.softSlate, 1);
    g.strokeCircle(0, 0, half - RING_PX - 8);
  });
  bakeGraphics(scene, NEEDLE_KEY, NEEDLE_LENGTH + 4, (g) => {
    // The gold half points right (toward the place); the Ink half is its tail.
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.lineStyle(4, COLOUR.ink, 1);
    const head = [
      new Phaser.Math.Vector2(NEEDLE_LENGTH, 0),
      new Phaser.Math.Vector2(0, -NEEDLE_HALF_WIDTH),
      new Phaser.Math.Vector2(0, NEEDLE_HALF_WIDTH),
    ];
    g.fillPoints(head, true);
    g.strokePoints(head, true);
    g.fillStyle(COLOUR.softSlate, 1);
    const tail = [
      new Phaser.Math.Vector2(-NEEDLE_LENGTH, 0),
      new Phaser.Math.Vector2(0, -NEEDLE_HALF_WIDTH),
      new Phaser.Math.Vector2(0, NEEDLE_HALF_WIDTH),
    ];
    g.fillPoints(tail, true);
    g.strokePoints(tail, true);
    g.fillStyle(COLOUR.ink, 1);
    g.fillCircle(0, 0, 6);
  });
}

export class BackButton {
  private readonly _disk: Phaser.GameObjects.Image;
  private readonly _needle: Phaser.GameObjects.Image;
  private readonly _parts: Phaser.GameObjects.Image[];
  private _shown = false;
  private _breath: Phaser.Tweens.Tween | null = null;

  constructor(
    private readonly _scene: Phaser.Scene,
    x: number,
    y: number,
    onClick: () => void,
  ) {
    bake(_scene);
    this._disk = addBaked(_scene, DISK_KEY).setPosition(x, y).setDepth(DEPTH);
    this._needle = addBaked(_scene, NEEDLE_KEY).setPosition(x, y).setDepth(DEPTH);
    this._parts = [this._disk, this._needle];
    this._disk.setInteractive({ useHandCursor: true });
    this._disk.on('pointerup', onClick);
    for (const part of this._parts) part.setVisible(false).setAlpha(0);
  }

  /** The objects, for the HUD to destroy with the rest. */
  get display(): readonly Phaser.GameObjects.Image[] {
    return this._parts;
  }

  /** Whether the button is showing. */
  get shown(): boolean {
    return this._shown;
  }

  /** Shows or hides the button (fading); the disk only takes a press while it shows. */
  setShown(shown: boolean): void {
    if (shown === this._shown) return;
    this._shown = shown;
    this._scene.tweens.killTweensOf(this._parts);
    this._breath?.stop();
    this._breath = null;
    if (shown) {
      for (const part of this._parts) part.setVisible(true).setScale(BAKED_SCALE * POP_FROM);
    }
    this._parts.forEach((part, i) => {
      this._scene.tweens.add({
        targets: part,
        alpha: shown ? 1 : 0,
        scale: shown ? BAKED_SCALE : BAKED_SCALE * POP_FROM,
        duration: FADE_MS * 2,
        ease: shown ? EASE.bouncy : 'Quad.In',
        onComplete: () => {
          if (!shown) part.setVisible(false);
          else if (i === 0) this._startBreath();
        },
      });
    });
    if (this._disk.input) this._disk.input.enabled = shown;
  }

  /** Turns the needle to point at `angle` (radians, 0 is right). */
  point(angle: number): void {
    this._needle.setRotation(angle);
  }

  destroy(): void {
    this._breath?.stop();
    this._scene.tweens.killTweensOf(this._parts);
    for (const part of this._parts) part.destroy();
  }

  private _startBreath(): void {
    this._breath?.stop();
    this._breath = this._scene.tweens.add({
      targets: this._disk,
      scale: BAKED_SCALE * BREATH_SCALE,
      duration: BREATH_MS,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });
  }
}
