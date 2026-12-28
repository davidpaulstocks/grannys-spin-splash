/**
 * The combo step's stamp, wordless: a sunburst medal with the combo's count on it pops out over the last
 * pop (bigger and hotter-coloured at each step), turns a little, then floats up and fades. One medal,
 * made once and reused; its burst is baked. It never goes up over a level-up's badge, and while it is up
 * the badge waits (`levelBadgeGate`), so the two never stack.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import { hudLean } from '../hud/hudLeanState';
import { first10Live } from '../first10/first10State';
import { levelBadgeUp, setStampUp } from '../level/levelBadgeGate';
import { playBottom } from '../playArea';
import { STAMP } from './feel.data';

const BURST_KEY = 'feel_combo_burst';
const R = 92;
const RAYS = 14;

function bakeBurst(scene: Phaser.Scene): void {
  bakeGraphics(scene, BURST_KEY, R + 4, (g) => {
    g.fillStyle(0xffffff, 1);
    for (let i = 0; i < RAYS; i++) {
      const a = (i / RAYS) * Math.PI * 2;
      const w = Math.PI / RAYS / 1.6;
      g.fillTriangle(
        Math.cos(a - w) * R * 0.45,
        Math.sin(a - w) * R * 0.45,
        Math.cos(a) * R,
        Math.sin(a) * R,
        Math.cos(a + w) * R * 0.45,
        Math.sin(a + w) * R * 0.45,
      );
    }
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, R * 0.5);
    g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 0, R * 0.44);
  });
}

export class ComboStamp {
  private readonly _burst: Phaser.GameObjects.Image;
  private readonly _num: Phaser.GameObjects.Text;
  private _up = false;

  constructor(private readonly _scene: Phaser.Scene) {
    bakeBurst(_scene);
    this._burst = _scene.add.image(0, 0, BURST_KEY).setDepth(STAMP.depth).setVisible(false);
    this._num = _scene.add
      .text(0, 0, '5', textStyle('displayL', '#1F2138', '#F5F2E8'))
      .setOrigin(0.5)
      .setDepth(STAMP.depth + 1)
      .setVisible(false);
  }

  /** Pops the medal for a combo of `count` at step `tier` (1 to 3) near (x, y); false when a badge holds the middle. */
  show(x: number, y: number, count: number, tier: number): boolean {
    if (levelBadgeUp() || first10Live()) return false;
    const s = this._scene;
    const size = STAMP.scale[tier - 1] ?? 1;
    const px = Math.min(view.right - R * size - 16, Math.max(view.left + R * size + 16, x));
    const py = Math.min(
      playBottom() - R * size,
      Math.max(view.top + R * size + 90, y - STAMP.liftPx),
    );
    s.tweens.killTweensOf([this._burst, this._num]);
    this._up = true;
    setStampUp(true);
    const k = BAKED_SCALE * size;
    this._burst
      .setPosition(px, py)
      .setTint(STAMP.colours[tier - 1] ?? COLOUR.sunnyGold)
      .setScale(0)
      .setAlpha(1)
      .setAngle(-20)
      .setVisible(!hudLean());
    this._num
      .setText(String(count))
      .setPosition(px, py)
      .setScale(0)
      .setAlpha(1)
      .setVisible(!hudLean());
    s.tweens.add({
      targets: this._burst,
      scale: k,
      angle: 10,
      duration: STAMP.inMs,
      ease: 'Back.Out',
    });
    s.tweens.add({ targets: this._num, scale: size, duration: STAMP.inMs, ease: 'Back.Out' });
    s.tweens.add({
      targets: [this._burst, this._num],
      y: py - STAMP.floatPx,
      alpha: 0,
      delay: STAMP.inMs + STAMP.holdMs,
      duration: STAMP.outMs,
      ease: 'Quad.In',
      onComplete: () => this._hide(),
    });
    return true;
  }

  private _hide(): void {
    this._burst.setVisible(false);
    this._num.setVisible(false);
    if (this._up) setStampUp(false);
    this._up = false;
  }

  destroy(): void {
    this._hide();
    this._burst.destroy();
    this._num.destroy();
  }
}
