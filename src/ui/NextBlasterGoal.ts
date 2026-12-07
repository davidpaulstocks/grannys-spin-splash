/**
 * The next blaster, kept in sight during a gig (2026-12-07). Poki's guide: "Set clear goals.
 * Finishing a level is a short-term goal; add long-term ones too. Stickman Hook dangles a new
 * character at the end of every level, and players keep swinging." Until now the next blaster
 * was only shown between gigs. A small plate carries its picture and a bar that fills as this
 * gig's coins come in on top of the coins already held; when it is full the bar turns Mint Green
 * and the picture bounces, and the results screen hands the blaster over.
 *
 * Baked plate, a picture and two plain rectangles: nothing here is traced again each frame.
 */

import type Phaser from 'phaser';

import { goalBadgePoint } from '../scenes/game/gigLayout';
import { nextReward } from '../systems/Rewards';
import { saveManager } from '../systems/SaveManager';
import { addBaked, bakeGraphics } from '../utils/bake';
import { COLOUR } from '../utils/colour';
import { addRewardPicture } from './RewardParts';

const PLATE = { width: 204, height: 76, radius: 20, outline: 4 } as const;
const PLATE_KEY = 'next_blaster_plate';
const PICTURE = { x: -52, width: 84, height: 56 } as const;
const BAR = { x: 2, width: 84, height: 16 } as const;
const DEPTH = 300;
const READY_BOUNCE = { scale: 1.14, ms: 420 } as const;

export class NextBlasterGoal {
  private readonly _fill: Phaser.GameObjects.Rectangle | null = null;
  private readonly _picture: Phaser.GameObjects.Image | null = null;
  private readonly _have: number = 0;
  private readonly _cost: number = 1;
  private _ready = false;

  constructor(private readonly _scene: Phaser.Scene) {
    const next = nextReward(saveManager.load());
    if (!next || next.kind !== 'gun') return;
    const at = goalBadgePoint(PLATE.width, PLATE.height);
    bakeGraphics(_scene, PLATE_KEY, PLATE.width / 2 + PLATE.outline, (g) => {
      const half = { w: PLATE.width / 2, h: PLATE.height / 2 };
      g.fillStyle(COLOUR.ink, 1);
      g.fillRoundedRect(-half.w, -half.h, PLATE.width, PLATE.height, PLATE.radius);
      g.fillStyle(COLOUR.cloud, 1);
      g.fillRoundedRect(
        -half.w + PLATE.outline,
        -half.h + PLATE.outline,
        PLATE.width - PLATE.outline * 2,
        PLATE.height - PLATE.outline * 2,
        PLATE.radius - PLATE.outline,
      );
    });
    addBaked(_scene, PLATE_KEY).setPosition(at.x, at.y).setDepth(DEPTH);
    this._picture = addRewardPicture(
      _scene,
      at.x + PICTURE.x,
      at.y,
      PICTURE.width,
      PICTURE.height,
      next,
    );
    this._picture?.setDepth(DEPTH + 1);
    _scene.add
      .rectangle(at.x + BAR.x, at.y, BAR.width, BAR.height, COLOUR.ink)
      .setOrigin(0, 0.5)
      .setDepth(DEPTH + 1);
    this._fill = _scene.add
      .rectangle(at.x + BAR.x, at.y, BAR.width, BAR.height, COLOUR.sunnyGold)
      .setOrigin(0, 0.5)
      .setScale(0, 1)
      .setDepth(DEPTH + 2);
    this._have = next.have;
    this._cost = Math.max(1, next.cost);
  }

  /** Shows how far this gig's coins, on top of the coins held, have got toward the next blaster. */
  update(gigCoins: number): void {
    if (!this._fill) return;
    const share = Math.min(1, (this._have + gigCoins) / this._cost);
    this._fill.setScale(share, 1);
    if (share < 1 || this._ready) return;
    this._ready = true;
    this._fill.setFillStyle(COLOUR.mintGreen);
    if (!this._picture) return;
    this._scene.tweens.add({
      targets: this._picture,
      scale: this._picture.scale * READY_BOUNCE.scale,
      duration: READY_BOUNCE.ms,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }
}
