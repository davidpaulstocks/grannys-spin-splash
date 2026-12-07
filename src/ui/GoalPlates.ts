/**
 * The two things a player is working toward, kept in sight during a gig (2026-12-07). Poki's
 * guide: "Set clear goals. Finishing a level is a short-term goal; add long-term ones too."
 *
 *  - The next blaster: its picture, a coin, and a bar filling with the coins held plus this gig's.
 *  - The next world: its picture, a star, and a bar showing the stars held against the stars it
 *    opens at. (The owner, after playing: "It's hard to see what the progression is between
 *    worlds. Like, am I trying to unlock certain worlds? No idea.")
 *
 * A full bar turns Mint Green and its picture bounces. A blaster's picture is fetched if it is not
 * loaded yet (the first version showed an empty plate once play had gone past the blasters loaded
 * at start-up). Baked plate and icons, pictures and plain rectangles: nothing is traced each frame.
 */

import type Phaser from 'phaser';

import { fetchGunArt } from '../entities/gun/gunArtLoader';
import { worldThumbKey } from '../entities/world/worldBackgrounds';
import { goalBadgePoint } from '../scenes/game/gigLayout';
import { totalStars } from '../systems/Progress';
import { nextReward, nextVenue } from '../systems/Rewards';
import { saveManager } from '../systems/SaveManager';
import { addBaked, bakeGraphics } from '../utils/bake';
import { COLOUR, shade } from '../utils/colour';
import { drawCoinIcon, drawStarIcon } from './icons';
import { addRewardPicture } from './RewardParts';

const PLATE = { width: 204, height: 76, radius: 20, outline: 4 } as const;
const PICTURE = { x: -52, width: 84, height: 56 } as const;
const ICON = { x: 12, radius: 9 } as const;
const BAR = { x: 28, width: 62, height: 16 } as const;
const DEPTH = 300;
const READY_BOUNCE = { scale: 1.14, ms: 420 } as const;
const KEYS = { plate: 'goal_plate', coin: 'goal_coin', star: 'goal_star' } as const;

/** One plate: a picture, an icon and a bar. */
class GoalPlate {
  private readonly _fill: Phaser.GameObjects.Rectangle;
  private _picture: Phaser.GameObjects.Image | null = null;
  private _ready = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    slot: number,
    iconKey: string,
  ) {
    const at = goalBadgePoint(PLATE.width, PLATE.height, slot);
    this._at = at;
    addBaked(_scene, KEYS.plate).setPosition(at.x, at.y).setDepth(DEPTH);
    addBaked(_scene, iconKey)
      .setPosition(at.x + ICON.x, at.y)
      .setDepth(DEPTH + 1);
    _scene.add
      .rectangle(at.x + BAR.x, at.y, BAR.width, BAR.height, COLOUR.ink)
      .setOrigin(0, 0.5)
      .setDepth(DEPTH + 1);
    this._fill = _scene.add
      .rectangle(at.x + BAR.x, at.y, BAR.width, BAR.height, COLOUR.sunnyGold)
      .setOrigin(0, 0.5)
      .setScale(0, 1)
      .setDepth(DEPTH + 2);
  }

  private readonly _at: { readonly x: number; readonly y: number };

  /** Where the plate's picture goes, and the box it must fit. */
  get pictureBox(): { x: number; y: number; width: number; height: number } {
    return {
      x: this._at.x + PICTURE.x,
      y: this._at.y,
      width: PICTURE.width,
      height: PICTURE.height,
    };
  }

  setPicture(picture: Phaser.GameObjects.Image | null): void {
    this._picture = picture?.setDepth(DEPTH + 1) ?? null;
  }

  /** Fills the bar to `share` (0 to 1); the first time it is full it turns green and the picture bounces. */
  setShare(share: number): void {
    const clamped = Math.min(1, Math.max(0, share));
    this._fill.setScale(clamped, 1);
    if (clamped < 1 || this._ready) return;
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

function bakeParts(scene: Phaser.Scene): void {
  bakeGraphics(scene, KEYS.plate, PLATE.width / 2 + PLATE.outline, (g) => {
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
  bakeGraphics(scene, KEYS.coin, ICON.radius + 3, (g) => {
    drawCoinIcon(g, ICON.radius + 2, COLOUR.ink, COLOUR.ink);
    drawCoinIcon(g, ICON.radius, COLOUR.sunnyGold, shade(COLOUR.sunnyGold, 0.72));
  });
  bakeGraphics(scene, KEYS.star, ICON.radius + 4, (g) => {
    drawStarIcon(g, ICON.radius + 3, COLOUR.ink);
    drawStarIcon(g, ICON.radius, COLOUR.sunnyGold);
  });
}

/** The next blaster and the next world, as two plates in the gig's HUD. */
/** The centre of the next blaster's plate, for anything that flies to it. */
export function blasterPlatePoint(): { x: number; y: number } {
  return goalBadgePoint(PLATE.width, PLATE.height, 0);
}

export class GoalPlates {
  private readonly _blaster: GoalPlate | null = null;
  private readonly _have: number = 0;
  private readonly _cost: number = 1;

  constructor(scene: Phaser.Scene) {
    bakeParts(scene);
    const save = saveManager.load();
    let slot = 0;

    const next = nextReward(save);
    if (next && next.kind === 'gun') {
      const plate = new GoalPlate(scene, slot++, KEYS.coin);
      const box = plate.pictureBox;
      const draw = (): Phaser.GameObjects.Image | null =>
        addRewardPicture(scene, box.x, box.y, box.width, box.height, next);
      const picture = draw();
      plate.setPicture(picture);
      if (!picture) fetchGunArt(scene, [next.id], () => plate.setPicture(draw()));
      this._blaster = plate;
      this._have = next.have;
      this._cost = Math.max(1, next.cost);
    }

    const world = nextVenue(save);
    if (world) {
      const plate = new GoalPlate(scene, slot, KEYS.star);
      const box = plate.pictureBox;
      const key = worldThumbKey(scene, world.venue.id);
      if (key) {
        const image = scene.add.image(box.x, box.y, key);
        image.setScale(Math.min(box.width / image.width, box.height / image.height));
        plate.setPicture(image);
      }
      plate.setShare(totalStars(save) / Math.max(1, world.venue.starsToOpen));
    }
  }

  /** Shows how far this gig's coins, on top of the coins held, have got toward the next blaster. */
  update(gigCoins: number): void {
    this._blaster?.setShare((this._have + gigCoins) / this._cost);
  }
}
