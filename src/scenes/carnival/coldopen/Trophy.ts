/** His crown, kept: it flies off him on the hit and sits on Granny's blaster for the rest of the session, hopping on every shot. */

import Phaser from 'phaser';

import { view } from '../../../utils/view';
import { TROPHY } from './coldOpen.data';

const FLY_LIFT_PX = 160;

export class Trophy {
  private _img: Phaser.GameObjects.Image | null = null;
  private _hop = 0;
  private _attached = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _key: string,
    private readonly _pivot: () => { x: number; y: number },
  ) {}

  /** The crown leaves (x, y) and lands on the blaster in `ms`, turning as it goes. */
  fly(x: number, y: number, ms: number): void {
    if (!this._scene.textures.exists(this._key)) return;
    const img = this._scene.add.image(x, y, this._key).setDepth(45);
    img.setScale(TROPHY.heightPx / img.height);
    this._img = img;
    const to = this._home();
    this._scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: ms,
      ease: 'Sine.easeInOut',
      onUpdate: (tw) => {
        const k = tw.getValue() ?? 0;
        img.setPosition(
          x + (to.x - x) * k,
          y + (to.y - y) * k - Math.sin(k * Math.PI) * FLY_LIFT_PX,
        );
        img.setAngle(k * 720 - 12);
      },
      onComplete: () => {
        this._attached = true;
        img.setAngle(-12);
      },
    });
  }

  /** A little hop (the blaster fired). */
  hop(): void {
    this._hop = TROPHY.hopMs;
  }

  private _home(): { x: number; y: number } {
    const p = this._pivot();
    return { x: p.x + TROPHY.dx, y: view.bottom - TROPHY.fromBottomPx };
  }

  update(dtMs: number): void {
    if (!this._img || !this._attached) return;
    if (this._hop > 0) this._hop -= dtMs;
    const h = this._home();
    const k = Math.max(0, this._hop) / TROPHY.hopMs;
    this._img.setPosition(h.x, h.y - Math.sin(k * Math.PI) * TROPHY.hopPx);
  }

  destroy(): void {
    this._img?.destroy();
    this._img = null;
  }
}
