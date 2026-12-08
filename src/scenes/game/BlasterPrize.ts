/**
 * The next blaster, won in the middle of a gig (2026-12-07). The owner, after filling the old
 * plate's bar: "when it did fill all the way up, there wasn't really a moment of reveal or kind
 * of climax or celebration... I'm not sure if the gun even changed."
 *
 * The blaster stands on the score bar at the coins it needs (`BarPrizes`). The moment the bar's
 * fill reaches it, it bursts off the bar to the middle of the screen over turning rays, with a
 * NEW flag and its name, then flies into Granny's hands and she fires it for the rest of the
 * gig. Play never stops. The purchase itself is still made when the gig is banked (the coins are
 * only in the vault then); one blaster a gig, as the hand-over has always been.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { audioOrchestra } from '../../audio/AudioOrchestra';
import { LOW_POWER } from '../../config';
import { GUN_DEFS } from '../../entities/gun/gun.data';
import { fetchGunArt } from '../../entities/gun/gunArtLoader';
import type { GunDef } from '../../entities/gun/gun.types';
import { spawnConfetti } from '../../entities/waterParticle/splashVFX';
import { nextReward } from '../../systems/Rewards';
import type { HudBlasterGoal } from '../../types/hud';
import type { SaveData } from '../../types/save';
import { blasterBadgePoint } from '../../ui/BarPrizes';
import { addRewardPicture } from '../../ui/RewardParts';
import { addBaked, BAKED_SCALE, bakeGraphics } from '../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../utils/colour';
import { EASE } from '../../utils/tween';
import { textStyle } from '../../utils/typography';
import { view } from '../../utils/view';
import {
  BLASTER_FLAG_HEIGHT,
  BLASTER_NAME_ROW,
  BLASTER_PART_GAP,
  blasterBlockHeight,
} from '../show/endCardLayout';
import { blasterNeed, savedShare } from './prizeRules';

const RAYS = {
  key: 'blaster_prize_rays',
  radius: 250,
  count: 12,
  alpha: 0.9,
  turnMs: 5000,
} as const;
const PICTURE = { width: 400, height: 240 } as const;
const FLAG = { width: 130, height: 50, y: -150, radius: 25 } as const;
const NAME_Y = 168;
const NAME_MAX_WIDTH = 560;
/** How far down the screen the blaster is shown, as a share of its height. */
const SHOWN_AT = 0.46;
const TIMING = { inMs: 340, holdMs: 950, outMs: 300, from: 0.15, to: 0.2 } as const;
const FLASH = { ms: 180, red: 255, green: 244, blue: 200 } as const;
const CONFETTI = [COLOUR.grannyPink, COLOUR.sunnyGold, COLOUR.waterBlue, COLOUR.mintGreen] as const;
const DEPTH = 520;

/** A place the celebration settles in: the block's centre and how tall its picture is. */
export interface BlasterSlot {
  readonly x: number;
  readonly y: number;
  readonly pictureHeight: number;
}

export interface BlasterPrizeDeps {
  readonly scene: Phaser.Scene;
  /** The save as the gig began. */
  readonly save: SaveData;
  readonly granny: () => { x: number; y: number };
  /** Puts this blaster in Granny's hands. */
  readonly hold: (gun: GunDef) => void;
}

interface Goal {
  readonly gun: GunDef;
  /** Gig coins at which it is reached. */
  readonly at: number;
}

function gunFor(save: SaveData): GunDef | null {
  const id = nextReward(save)?.id;
  return GUN_DEFS.find((g) => g.id === id) ?? null;
}

/**
 * The celebration itself: the blaster bursts from its badge on the score bar to the middle of the
 * screen over turning rays, with a NEW flag and its name, holds, then flies to Granny. Play goes
 * on underneath. `onLanded` runs as it reaches her.
 */
export function celebrateBlaster(
  scene: Phaser.Scene,
  gun: GunDef,
  grannyAt: () => { x: number; y: number },
  onLanded: () => void,
  /** Where it bursts from: the score bar's blaster badge by default (the Show's chest passes its own). */
  origin?: { readonly x: number; readonly y: number },
  /**
   * Where it settles instead of the middle of the screen, as a block of its own (no rays): the
   * Show's end card gives it a slot between the stars and the coin line.
   */
  slot?: BlasterSlot,
): void {
  fetchGunArt(scene, [gun.id]);
  bakeGraphics(scene, RAYS.key, RAYS.radius + 1, (g) => {
    const step = (Math.PI * 2) / RAYS.count;
    g.fillStyle(COLOUR.sunnyGold, RAYS.alpha);
    for (let i = 0; i < RAYS.count; i++) {
      const a = i * step;
      g.fillTriangle(
        0,
        0,
        Math.cos(a - step / 4) * RAYS.radius,
        Math.sin(a - step / 4) * RAYS.radius,
        Math.cos(a + step / 4) * RAYS.radius,
        Math.sin(a + step / 4) * RAYS.radius,
      );
    }
  });
  const from = origin ?? blasterBadgePoint();
  const card = scene.add.container(from.x, from.y).setDepth(DEPTH).setScale(TIMING.from);
  const rays = addBaked(scene, RAYS.key).setScale(BAKED_SCALE);
  if (slot) rays.setVisible(false);
  else scene.tweens.add({ targets: rays, angle: 360, duration: RAYS.turnMs, repeat: -1 });
  // In a slot the block is stacked flag, picture, name from its top; otherwise it hangs about the middle.
  const block = slot ? blasterBlockHeight(slot.pictureHeight) : 0;
  const top = -block / 2;
  const flagY = slot ? top + BLASTER_FLAG_HEIGHT / 2 : FLAG.y;
  const pictureY = slot ? top + BLASTER_FLAG_HEIGHT + BLASTER_PART_GAP + slot.pictureHeight / 2 : 0;
  const nameY = slot ? top + block - BLASTER_NAME_ROW / 2 : NAME_Y;
  const flag = scene.add.graphics().setY(flagY - FLAG.y);
  flag.fillStyle(COLOUR.ink, 1);
  flag.fillRoundedRect(
    -FLAG.width / 2 - 4,
    FLAG.y - FLAG.height / 2 - 4,
    FLAG.width + 8,
    FLAG.height + 8,
    FLAG.radius + 4,
  );
  flag.fillStyle(COLOUR.sunnyGold, 1);
  flag.fillRoundedRect(
    -FLAG.width / 2,
    FLAG.y - FLAG.height / 2,
    FLAG.width,
    FLAG.height,
    FLAG.radius,
  );
  const flagText = scene.add
    .text(0, flagY, 'NEW', textStyle('displayM', COLOUR_HEX.ink, COLOUR_HEX.sunnyGold))
    .setOrigin(0.5);
  const name = scene.add
    .text(0, nameY, gun.name, textStyle('displayM', COLOUR_HEX.cloud, COLOUR_HEX.ink))
    .setOrigin(0.5);
  if (name.width > NAME_MAX_WIDTH) name.setScale(NAME_MAX_WIDTH / name.width);
  card.add([rays, flag, flagText, name]);
  const pictureHeight = slot ? slot.pictureHeight : PICTURE.height;
  const picture = addRewardPicture(
    scene,
    0,
    pictureY,
    (pictureHeight * PICTURE.width) / PICTURE.height,
    pictureHeight,
    {
      kind: 'gun',
      id: gun.id,
    },
  );
  if (picture) card.add(picture);

  const centre = slot
    ? { x: slot.x, y: slot.y }
    : { x: (view.left + view.right) / 2, y: view.top + (view.bottom - view.top) * SHOWN_AT };
  audioOrchestra.accent('golden');
  audioOrchestra.accent('cheer');
  if (!LOW_POWER) {
    scene.cameras.main.flash(FLASH.ms, FLASH.red, FLASH.green, FLASH.blue);
    spawnConfetti(scene, centre.x, centre.y, CONFETTI, DEPTH - 1);
  }
  scene.tweens.add({
    targets: card,
    x: centre.x,
    y: centre.y,
    scale: 1,
    duration: TIMING.inMs,
    ease: EASE.bouncy,
    onComplete: () => {
      const granny = grannyAt();
      scene.tweens.add({
        targets: card,
        x: granny.x,
        y: granny.y,
        scale: TIMING.to,
        delay: TIMING.holdMs,
        duration: TIMING.outMs,
        ease: 'Quad.easeIn',
        onComplete: () => {
          card.destroy();
          if (scene.sys.isActive()) onLanded();
        },
      });
    },
  });
}

export class BlasterPrize {
  private _goal: Goal | null;
  /** What the blasters already won this gig will cost when it is banked. */
  private _spent = 0;
  private _wonId: string | null = null;

  constructor(private readonly _d: BlasterPrizeDeps) {
    const gun = gunFor(_d.save);
    this._goal = gun ? { gun, at: blasterNeed(gun.cost, _d.save.vault) } : null;
    if (gun) fetchGunArt(_d.scene, [gun.id]);
  }

  /** The blaster won in this gig, if one was. */
  get wonId(): string | null {
    return this._wonId;
  }

  /** What the score bar should show, given the coins on the counter. */
  hud(coins: number): HudBlasterGoal | null {
    const goal = this._goal;
    if (!goal) return null;
    const saved = savedShare(this._d.save.vault - this._spent, coins, goal.gun.cost);
    return { id: goal.gun.id, at: goal.at, saved };
  }

  /** One frame: hands the blaster over the moment the counter reaches it. One a gig. */
  update(coins: number): void {
    const goal = this._goal;
    if (!goal || this._wonId !== null || coins < goal.at) return;
    this._wonId = goal.gun.id;
    this._spent += goal.gun.cost;
    const owned = [...this._d.save.unlockedGuns, goal.gun.id];
    const next = gunFor({ ...this._d.save, unlockedGuns: owned });
    this._goal = next
      ? { gun: next, at: blasterNeed(next.cost + this._spent, this._d.save.vault) }
      : null;
    this._celebrate(goal.gun);
  }

  private _celebrate(gun: GunDef): void {
    celebrateBlaster(this._d.scene, gun, this._d.granny, () => this._hand(gun));
  }

  /** Into her hands, if its picture has arrived; if not, she has it from the next gig as before. */
  private _hand(gun: GunDef): void {
    const scene = this._d.scene;
    const ready =
      scene.textures.exists(SPRITE_KEYS.gun(gun.id)) &&
      scene.cache.json.exists(SPRITE_KEYS.gunAnchorKey(gun.id));
    if (!ready || !scene.sys.isActive()) return;
    this._d.hold(gun);
    audioOrchestra.accent('powerup');
  }
}
