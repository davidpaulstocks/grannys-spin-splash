/**
 * The prizes on the score bar (2026-12-07). The owner, after playing with two small plates: "it
 * wasn't very obvious what they were for... very small. It didn't feel like they were filling
 * up. It wasn't clear what would happen when they filled up." So the prizes stand on the one bar
 * everybody watches:
 *
 * - the next blaster hangs from the bar at the coins it needs, in a ring that fills with what is
 *   saved; when the bar's fill reaches it the gig hands it over (`BlasterPrize`);
 * - the next world sits at the bar's far end with the stars it still needs; each star won flies
 *   into it, and at none left it turns gold: it opens on the way to the next gig.
 */

import type Phaser from 'phaser';

import { fetchGunArt } from '../entities/gun/gunArtLoader';
import { badgeShare } from '../scenes/game/prizeRules';
import type { HudBlasterGoal, HudRefreshData, HudWorldGoal } from '../types/hud';
import { addBaked, BAKED_SCALE, bakeGraphics } from '../utils/bake';
import { strokeArc } from '../utils/cheapShapes';
import { COLOUR, COLOUR_HEX } from '../utils/colour';
import { EASE } from '../utils/tween';
import { textStyle } from '../utils/typography';
import { drawStarIcon } from './icons';
import { addRewardPicture } from './RewardParts';
import { addWorldThumb } from './worldThumb';

const BADGE = { radius: 30, outline: 4, drop: 50, ring: 6, picture: { width: 50, height: 34 } };
const BADGE_KEY = 'bar_prize_badge';
const STEM = { width: 6, top: 10 } as const;
const SLIDE_MS = 320;
const POP = { scale: 1.35, ms: 260 } as const;
const WORLD = { width: 104, height: 66, radius: 14, outline: 4, starRadius: 15 } as const;
const WORLD_COUNT_OFFSET = { x: 34, y: 26 } as const;
const STAR_FLIGHT_MS = 420;
const DEPTH = 20;
const TOP = -Math.PI / 2;
const TURN = Math.PI * 2;
const SAVED_STEP = 0.01;

/** The bar the prizes stand on, in the HUD's own coordinates. */
export interface PrizeBar {
  readonly left: number;
  readonly width: number;
  /** The bar's centre line. */
  readonly y: number;
  /** Where the world's picture is centred. */
  readonly world: { readonly x: number; readonly y: number };
}

let blasterPoint = { x: 0, y: 0 };

/** Where the next blaster's badge hangs now, for anything that flies to or from it. */
export function blasterBadgePoint(): { x: number; y: number } {
  return blasterPoint;
}

export class BarPrizes {
  private readonly _badge: Phaser.GameObjects.Container;
  private readonly _ring: Phaser.GameObjects.Graphics;
  private _picture: Phaser.GameObjects.Image | null = null;
  private _blasterId: string | null = null;
  private _saved = -1;
  private _world: Phaser.GameObjects.Container | null = null;
  private _worldFrame: Phaser.GameObjects.Graphics | null = null;
  private _worldPicture: Phaser.GameObjects.Image | null = null;
  private _count: Phaser.GameObjects.Text | null = null;
  private _starsLeft = -1;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _bar: PrizeBar,
  ) {
    bakeGraphics(_scene, BADGE_KEY, BADGE.radius + BADGE.outline + 1, (g) => {
      g.fillStyle(COLOUR.ink, 1);
      g.fillCircle(0, 0, BADGE.radius + BADGE.outline);
      g.fillStyle(COLOUR.cloud, 1);
      g.fillCircle(0, 0, BADGE.radius);
    });
    const y = _bar.y + BADGE.drop;
    this._badge = _scene.add
      .container(_bar.left + _bar.width, y)
      .setDepth(DEPTH)
      .setVisible(false);
    const stem = _scene.add.graphics();
    stem.fillStyle(COLOUR.ink, 1);
    stem.fillRect(-STEM.width / 2, -BADGE.drop + STEM.top, STEM.width, BADGE.drop - STEM.top);
    this._ring = _scene.add.graphics();
    this._badge.add([stem, addBaked(_scene, BADGE_KEY).setScale(BAKED_SCALE), this._ring]);
    blasterPoint = { x: this._badge.x, y };
  }

  /** One frame: moves the blaster to where it now stands, fills its ring, counts the world's stars down. */
  update(data: HudRefreshData): void {
    this._updateBlaster(data.blasterGoal, data.starTargets[2]);
    this._updateWorld(data.worldGoal, data.coins, data.starTargets[2]);
  }

  private _updateBlaster(goal: HudBlasterGoal | null, barCoins: number): void {
    this._badge.setVisible(goal !== null);
    if (!goal) return;
    const x = this._bar.left + this._bar.width * badgeShare(goal.at, barCoins);
    if (goal.id !== this._blasterId) {
      const first = this._blasterId === null;
      this._blasterId = goal.id;
      this._picture?.destroy();
      this._picture = null;
      this._saved = -1;
      fetchGunArt(this._scene, [goal.id]);
      this._scene.tweens.killTweensOf(this._badge);
      if (first) this._badge.x = x;
      else {
        this._scene.tweens.add({
          targets: this._badge,
          x,
          duration: SLIDE_MS,
          ease: EASE.standardOut,
        });
        this._pop(this._badge);
      }
    }
    blasterPoint = { x, y: this._badge.y };
    if (!this._picture) {
      this._picture = addRewardPicture(
        this._scene,
        0,
        0,
        BADGE.picture.width,
        BADGE.picture.height,
        {
          kind: 'gun',
          id: goal.id,
        },
      );
      if (this._picture) this._badge.add(this._picture);
    }
    if (Math.abs(goal.saved - this._saved) < SAVED_STEP && goal.saved < 1) return;
    this._saved = goal.saved;
    const g = this._ring;
    g.clear();
    g.lineStyle(BADGE.ring, goal.saved >= 1 ? COLOUR.mintGreen : COLOUR.sunnyGold, 1);
    strokeArc(g, 0, 0, BADGE.radius - BADGE.ring / 2, TOP, TOP + Math.max(0.02, goal.saved) * TURN);
  }

  private _updateWorld(goal: HudWorldGoal | null, coins: number, barCoins: number): void {
    if (!goal) return;
    if (!this._world) this._buildWorld(goal);
    this._addWorldPicture(goal.id);
    if (goal.starsLeft === this._starsLeft) return;
    const fewer = this._starsLeft >= 0 && goal.starsLeft < this._starsLeft;
    this._starsLeft = goal.starsLeft;
    if (fewer) this._flyStar(coins, barCoins);
    this._count?.setText(goal.starsLeft > 0 ? String(goal.starsLeft) : '');
    this._drawWorldFrame(goal.starsLeft <= 0);
    if (this._world) this._pop(this._world);
  }

  private _buildWorld(goal: HudWorldGoal): void {
    const scene = this._scene;
    const world = scene.add.container(this._bar.world.x, this._bar.world.y).setDepth(DEPTH);
    this._world = world;
    this._worldFrame = scene.add.graphics();
    world.add(this._worldFrame);
    this._addWorldPicture(goal.id);
    const star = scene.add.graphics({ x: WORLD_COUNT_OFFSET.x, y: WORLD_COUNT_OFFSET.y });
    drawStarIcon(star, WORLD.starRadius + 3, COLOUR.ink);
    drawStarIcon(star, WORLD.starRadius, COLOUR.sunnyGold);
    this._count = scene.add
      .text(
        WORLD_COUNT_OFFSET.x,
        WORLD_COUNT_OFFSET.y + 1,
        '',
        textStyle('bodyM', COLOUR_HEX.ink, COLOUR_HEX.sunnyGold),
      )
      .setOrigin(0.5);
    world.add([star, this._count]);
  }

  /** The world's picture, behind its star count; tried again each frame until it has loaded. */
  private _addWorldPicture(worldId: string): void {
    if (this._worldPicture || !this._world) return;
    this._worldPicture = addWorldThumb(
      this._scene,
      worldId,
      WORLD.width - WORLD.outline * 2,
      WORLD.height - WORLD.outline * 2,
    );
    if (this._worldPicture) this._world.addAt(this._worldPicture, 1);
  }

  private _drawWorldFrame(open: boolean): void {
    const g = this._worldFrame;
    if (!g) return;
    g.clear();
    g.fillStyle(open ? COLOUR.sunnyGold : COLOUR.ink, 1);
    const grow = open ? WORLD.outline : 0;
    g.fillRoundedRect(
      -WORLD.width / 2 - grow,
      -WORLD.height / 2 - grow,
      WORLD.width + grow * 2,
      WORLD.height + grow * 2,
      WORLD.radius + grow,
    );
  }

  /** A star won in this gig flies from the bar's fill to the world it counts toward. */
  private _flyStar(coins: number, barCoins: number): void {
    const from = this._bar.left + this._bar.width * badgeShare(coins, barCoins);
    const star = this._scene.add.graphics({ x: from, y: this._bar.y }).setDepth(DEPTH + 1);
    drawStarIcon(star, WORLD.starRadius + 3, COLOUR.ink);
    drawStarIcon(star, WORLD.starRadius, COLOUR.sunnyGold);
    this._scene.tweens.add({
      targets: star,
      x: this._bar.world.x,
      y: this._bar.world.y,
      duration: STAR_FLIGHT_MS,
      ease: EASE.standardOut,
      onComplete: () => star.destroy(),
    });
  }

  private _pop(target: Phaser.GameObjects.Container): void {
    target.setScale(POP.scale);
    this._scene.tweens.add({ targets: target, scale: 1, duration: POP.ms, ease: EASE.bouncy });
  }
}
