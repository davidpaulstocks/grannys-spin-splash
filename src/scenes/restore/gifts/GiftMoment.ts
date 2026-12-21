/**
 * One gift: the wrapped box drops at the foot of the cage, glowing; `GIFT_OPEN_S` of water opens it
 * (left alone for `GIFT_WAIT_MS` it opens itself), then the new blaster's card (its picture, a NEW
 * flag and its name: no rarity word, no POWER) holds for `GIFT_REVEAL_MS`. No clock: the waits are
 * counted from the frames the scene hands `update`.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { LOW_POWER } from '../../../config';
import type { GunDef } from '../../../entities/gun/gun.types';
import { spawnConfetti } from '../../../entities/waterParticle/splashVFX';
import { addRewardPicture } from '../../../ui/RewardParts';
import { bakeGraphics, addBaked } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { loadPictures } from '../../../utils/onDemandArt';
import { EASE } from '../../../utils/tween';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import { RESTORE_DEPTH, SOAK_REACH } from '../restore.data';
import type { Landing, Point } from '../restore.types';
import { boxOpens, boxProgress, cardCloses } from './giftRules';
import { BOX, CARD } from './gifts.data';

const GLOW_KEY = 'restore-gift-glow';
const CLOSED = {
  key: SPRITE_KEYS.mapObject('chest_closed'),
  path: SPRITE_KEYS.mapObjectPath('chest_closed'),
};
const OPEN = {
  key: SPRITE_KEYS.mapObject('chest_open'),
  path: SPRITE_KEYS.mapObjectPath('chest_open'),
};
const CONFETTI = [COLOUR.grannyPink, COLOUR.sunnyGold, COLOUR.waterBlue, COLOUR.mintGreen] as const;

export type GiftPhase = 'box' | 'card' | 'done';

export interface GiftMomentHooks {
  /** The box has opened: the card is about to show. */
  readonly onOpened: () => void;
  /** The card closed (by itself or by a press). */
  readonly onClosed: () => void;
}

export class GiftMoment {
  phase: GiftPhase = 'box';
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _glow: Phaser.GameObjects.Image;
  private _body: Phaser.GameObjects.Image | Phaser.GameObjects.Container;
  private _card: Phaser.GameObjects.Container | null = null;
  private _water = 0;
  private _waited = 0;
  private _shown = 0;
  private _pressed = false;
  private _landed = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _at: Point,
    private readonly _gun: GunDef,
    private readonly _hooks: GiftMomentHooks,
  ) {
    bakeGraphics(_scene, GLOW_KEY, BOX.glowR, (g) => {
      for (let i = 4; i >= 1; i--)
        g.fillStyle(COLOUR.sunnyGold, 0.12 * (5 - i)).fillCircle(0, 0, (BOX.glowR * i) / 4);
    });
    this._glow = addBaked(_scene, GLOW_KEY).setAlpha(BOX.glowAlpha[0]);
    this._body = this._wrapped(CLOSED.key);
    this._box = _scene.add.container(_at.x, _at.y - BOX.dropFrom).setDepth(RESTORE_DEPTH.gift);
    this._box.add([this._glow, this._body]).setAlpha(0);
    loadPictures(_scene, [CLOSED, OPEN], () => this._swapBody(CLOSED.key));
    _scene.tweens.add({
      targets: this._box,
      y: _at.y,
      alpha: 1,
      duration: BOX.dropMs,
      ease: 'Bounce.easeOut',
      onComplete: () => {
        this._landed = true;
      },
    });
    _scene.tweens.add({
      targets: this._glow,
      alpha: BOX.glowAlpha[1],
      duration: BOX.glowMs,
      yoyo: true,
      repeat: -1,
    });
  }

  /** Where the box is (its middle). */
  get point(): Point {
    return { x: this._at.x, y: this._at.y - BOX.height / 2 };
  }

  /** Water on the box; true when it is the box's (so it stops here). */
  takeWater(landing: Landing): boolean {
    if (this.phase !== 'box' || !this._landed) return false;
    const reach = (BOX.height / 2) * BOX.reachScale * SOAK_REACH;
    const dx = landing.x - this._at.x;
    const dy = landing.y - (this._at.y - BOX.height / 2);
    if (dx * dx + dy * dy > reach * reach) return false;
    this._water += landing.seconds;
    this._box.setScale(1 + BOX.swellMax * boxProgress(this._water));
    return true;
  }

  /** A press anywhere (the card closes on it once it has been up long enough). */
  press(): void {
    this._pressed = true;
  }

  /** Opens the box now (the debug hook and the self-opening wait). */
  openNow(): void {
    if (this.phase === 'box') this._open();
  }

  update(delta: number): void {
    if (this.phase === 'box') {
      this._waited += this._landed ? delta : 0;
      if (boxOpens(this._water, this._waited)) this._open();
    } else if (this.phase === 'card') {
      this._shown += delta;
      if (cardCloses(this._shown, this._pressed)) this._close();
    }
  }

  destroy(): void {
    this._scene.tweens.killTweensOf([this._box, this._glow]);
    this._box.destroy();
    if (this._card) this._scene.tweens.killTweensOf(this._card);
    this._card?.destroy();
    this.phase = 'done';
  }

  private _open(): void {
    const scene = this._scene;
    this.phase = 'card';
    this._pressed = false;
    audioOrchestra.accent('golden');
    this._swapBody(OPEN.key);
    scene.tweens.add({
      targets: this._box,
      scale: 1.35,
      alpha: 0,
      duration: BOX.openMs,
      ease: EASE.bouncy,
    });
    const p = this.point;
    if (!LOW_POWER) spawnConfetti(scene, p.x, p.y, CONFETTI, RESTORE_DEPTH.card - 1);
    this._hooks.onOpened();
    this._showCard();
  }

  private _showCard(): void {
    const scene = this._scene;
    const x = view.centreX;
    const y = view.top + view.height * CARD.yShare;
    const card = scene.add
      .container(x, y)
      .setDepth(RESTORE_DEPTH.card)
      .setScale(CARD.fromScale)
      .setAlpha(0);
    const flag = scene.add.graphics();
    const f = CARD.flag;
    flag
      .fillStyle(COLOUR.ink, 1)
      .fillRoundedRect(
        -f.width / 2 - 4,
        f.y - f.height / 2 - 4,
        f.width + 8,
        f.height + 8,
        f.radius + 4,
      );
    flag
      .fillStyle(COLOUR.sunnyGold, 1)
      .fillRoundedRect(-f.width / 2, f.y - f.height / 2, f.width, f.height, f.radius);
    const flagText = scene.add
      .text(0, f.y, 'NEW', textStyle('displayM', COLOUR_HEX.ink, COLOUR_HEX.sunnyGold))
      .setOrigin(0.5);
    const name = scene.add
      .text(0, CARD.nameY, this._gun.name, textStyle('displayM', COLOUR_HEX.cloud, COLOUR_HEX.ink))
      .setOrigin(0.5);
    if (name.width > CARD.nameMaxWidth) name.setScale(CARD.nameMaxWidth / name.width);
    card.add([flag, flagText, name]);
    const picture = addRewardPicture(scene, 0, 0, CARD.pictureWidth, CARD.pictureHeight, {
      kind: 'gun',
      id: this._gun.id,
    });
    if (picture) card.add(picture);
    this._card = card;
    scene.tweens.add({ targets: card, scale: 1, alpha: 1, duration: CARD.inMs, ease: EASE.bouncy });
  }

  private _close(): void {
    this.phase = 'done';
    const card = this._card;
    this._hooks.onClosed();
    this._box.destroy();
    if (!card) return;
    this._scene.tweens.add({
      targets: card,
      alpha: 0,
      duration: CARD.outMs,
      onComplete: () => card.destroy(),
    });
  }

  /** The chest's picture, or a baked wrapped parcel when it has not arrived. */
  private _wrapped(key: string): Phaser.GameObjects.Image | Phaser.GameObjects.Container {
    if (this._scene.textures.exists(key)) {
      const image = this._scene.add.image(0, -BOX.height / 2, key);
      return image.setScale(BOX.height / image.height);
    }
    const parcel = this._scene.add.graphics();
    const w = BOX.fallbackWidth;
    parcel.fillStyle(COLOUR.grannyPink, 1).fillRoundedRect(-w / 2, -BOX.height, w, BOX.height, 14);
    parcel.fillStyle(COLOUR.sunnyGold, 1).fillRect(-8, -BOX.height, 16, BOX.height);
    parcel.fillRect(-w / 2, -BOX.height / 2 - 8, w, 16);
    parcel.lineStyle(4, COLOUR.ink, 1).strokeRoundedRect(-w / 2, -BOX.height, w, BOX.height, 14);
    return this._scene.add.container(0, 0, [parcel]);
  }

  private _swapBody(key: string): void {
    if (!this._scene.textures.exists(key) || !this._box?.active) return;
    const old = this._body;
    const fresh = this._wrapped(key);
    this._box.addAt(fresh, 1);
    old.destroy();
    this._body = fresh;
  }
}
