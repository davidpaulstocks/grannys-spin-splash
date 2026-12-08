/**
 * The map's BUY offer (owner, 2026-12-08: "no one ever ends up buying a new gun... highlight more
 * prominently that you can now afford the new gun"). When the bank can pay for the next blaster a
 * panel rises over the BLASTER card: the blaster's picture large, a NEW flag and a big gold BUY
 * button with a coin and the price, glowing and bouncing. When the selected place needs a
 * stronger blaster than the player holds, the place's red bolts are echoed on it and it pulses
 * faster. A small cross puts it away for this visit. Pressing BUY pours the bank's coins into the
 * picture, buys and equips the blaster and plays its reveal; the map then starts again so the
 * cards show the new blaster (and the next offer, if that too can be afforded).
 */

import type Phaser from 'phaser';

import { fetchGunArt } from '../../entities/gun/gunArtLoader';
import type { PowerNeed } from '../../systems/blasterNeed';
import type { NextReward } from '../../systems/Rewards';
import { createButton } from '../../ui/Button';
import { pourCoins } from '../../ui/CoinPour';
import { buyGunWithReveal } from '../../ui/gunPurchase';
import { drawCrossIcon } from '../../ui/icons';
import { addRewardPicture } from '../../ui/RewardParts';
import { bakeGraphicsRect, BAKED_SCALE, addBaked } from '../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../utils/colour';
import { formatCount } from '../../utils/formatCount';
import { textStyle } from '../../utils/typography';
import { ensurePowerTexture, pulses } from './PowerReadout';
import {
  OFFER_BUY_HEIGHT,
  OFFER_CLOSE_ZONE,
  OFFER_PICTURE_SIZE,
  type OfferLayout,
} from './offerLayout';

/** Above the HUD (20, 21) and below the coin pour and the reveal. */
const DEPTH = 24;
const POUR_DEPTH = 40;
const PANEL_KEY = 'map-offer-panel';
const GLOW_KEY = 'map-offer-glow';
const CLOSE_KEY = 'map-offer-close';
const CORNER = 28;
const OUTLINE_PX = 5;
const GLOW_PAD = 18;
const CLOSE_RADIUS = 26;
/** The button is drawn this big relative to an LG button's 84 px so it is `OFFER_BUY_HEIGHT` tall. */
const LG_BUTTON_HEIGHT = 84;
const BUY_SCALE = OFFER_BUY_HEIGHT / LG_BUTTON_HEIGHT;
/** The glow breathes and the panel bounces; a blaster too weak for the place does both faster and harder. */
const CALM = { glowMs: 700, bounceMs: 520, bouncePx: 8, pulse: 1.05 } as const;
const URGENT = { glowMs: 380, bounceMs: 340, bouncePx: 12, pulse: 1.09 } as const;
const GLOW_LOW = 0.35;
const RISE_MS = 320;
const RISE_PX = 40;
/** A beat before a follow-up offer rises, ms. */
export const OFFER_BEAT_MS = 700;
/** The NEW flag's size and tilt. */
const FLAG = { dx: -92, dy: -62, width: 76, height: 38, tilt: -0.22 } as const;
/** The echoed bolts sit this far up from the picture's foot. */
const BOLTS_RISE = 18;

/** What the offer needs. */
export interface MapOfferConfig {
  readonly scene: Phaser.Scene;
  readonly layout: OfferLayout;
  readonly reward: NextReward;
  /** The selected place's need, for the echoed bolts (null when none is known). */
  readonly need: PowerNeed | null;
  /** Where the coin counter is, and how to set its number. */
  readonly bank: { readonly at: { x: number; y: number }; readonly set: (value: number) => void };
  /** BUY was pressed: the map holds still. */
  readonly onBegin: () => void;
  /** The cross was pressed. */
  readonly onDismiss: () => void;
  /** The reveal has closed (or the purchase failed): the map may start again. */
  readonly onDone: () => void;
}

function bakePanel(scene: Phaser.Scene, w: number, h: number): void {
  bakeGraphicsRect(scene, PANEL_KEY, w / 2, h / 2, (g) => {
    g.fillStyle(COLOUR.cloud, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, CORNER);
    g.lineStyle(OUTLINE_PX, COLOUR.ink, 1);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, CORNER);
  });
  const gw = w + GLOW_PAD * 2;
  const gh = h + GLOW_PAD * 2;
  bakeGraphicsRect(scene, GLOW_KEY, gw / 2, gh / 2, (g) => {
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.fillRoundedRect(-gw / 2, -gh / 2, gw, gh, CORNER + GLOW_PAD);
  });
  bakeGraphicsRect(scene, CLOSE_KEY, CLOSE_RADIUS + 4, CLOSE_RADIUS + 4, (g) => {
    g.fillStyle(COLOUR.ink, 1);
    g.fillCircle(0, 0, CLOSE_RADIUS + 3);
    g.fillStyle(COLOUR.cloud, 1);
    g.fillCircle(0, 0, CLOSE_RADIUS - 2);
    drawCrossIcon(g, CLOSE_RADIUS, COLOUR.ink);
  });
}

/** One offer on the map. */
export class MapOffer {
  private _buyButton!: Phaser.GameObjects.Container;
  private _controls: Phaser.GameObjects.GameObject[] = [];
  private readonly _holder: Phaser.GameObjects.Container;
  private readonly _glow: Phaser.GameObjects.Image;
  private _pressed = false;

  constructor(private readonly _c: MapOfferConfig) {
    const { scene, layout: at, reward } = _c;
    bakePanel(scene, at.panel.width, at.panel.height);
    const urgent = _c.need !== null && pulses(_c.need);
    const tune = urgent ? URGENT : CALM;
    const holder = scene.add.container(0, 0).setDepth(DEPTH);
    this._holder = holder;
    this._glow = addBaked(scene, GLOW_KEY).setPosition(at.panel.x, at.panel.y).setAlpha(GLOW_LOW);
    const panel = addBaked(scene, PANEL_KEY).setPosition(at.panel.x, at.panel.y);
    holder.add([this._glow, panel]);
    this._pointer(holder);
    const place = (): void => {
      if (!this._holder.active) return;
      const picture = addRewardPicture(
        scene,
        at.picture.x,
        at.picture.y,
        OFFER_PICTURE_SIZE,
        OFFER_PICTURE_SIZE,
        {
          kind: 'gun',
          id: reward.id,
        },
      );
      if (picture && holder.active) holder.add(picture);
    };
    fetchGunArt(scene, [reward.id], place);
    place();
    this._flag(holder);
    if (_c.need && urgent) {
      const bolts = scene.add
        .image(
          at.picture.x,
          at.picture.y + OFFER_PICTURE_SIZE / 2 - BOLTS_RISE,
          ensurePowerTexture(scene, _c.need),
        )
        .setScale(BAKED_SCALE);
      holder.add(bolts);
      scene.tweens.add({
        targets: bolts,
        alpha: 0.35,
        duration: tune.glowMs,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.InOut',
      });
    }
    const buy = createButton(scene, {
      x: at.buy.x,
      y: at.buy.y,
      label: formatCount(reward.cost),
      icon: 'coin',
      variant: 'reward',
      size: 'lg',
      minWidth: 120,
      onClick: () => this._buy(),
    });
    buy.setScale(BUY_SCALE);
    const close = scene.add.image(at.close.x, at.close.y, CLOSE_KEY).setScale(BAKED_SCALE);
    const zone = scene.add
      .zone(at.close.x, at.close.y, OFFER_CLOSE_ZONE, OFFER_CLOSE_ZONE)
      .setInteractive({ useHandCursor: true });
    zone.on('pointerup', () => this._dismiss());
    holder.add([buy, close, zone]);
    this._buyButton = buy;
    this._controls = [buy, close, zone];
    // It rises into place, then glows, bounces and presses to be pressed.
    holder.setAlpha(0).setY(RISE_PX);
    scene.tweens.add({ targets: holder, alpha: 1, y: 0, duration: RISE_MS, ease: 'Back.Out' });
    scene.time.delayedCall(RISE_MS, () => this._animate(tune));
  }

  /** Takes the offer away. */
  destroy(): void {
    this._c.scene.tweens.killTweensOf([this._holder, this._glow, this._buyButton]);
    this._holder.destroy();
  }

  private _animate(tune: typeof CALM | typeof URGENT): void {
    const { scene } = this._c;
    if (!this._holder.active || this._pressed) return;
    scene.tweens.add({
      targets: this._glow,
      alpha: 1,
      duration: tune.glowMs,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });
    scene.tweens.add({
      targets: this._holder,
      y: -tune.bouncePx,
      duration: tune.bounceMs,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.Out',
    });
    scene.tweens.add({
      targets: this._buyButton,
      scale: BUY_SCALE * tune.pulse,
      duration: tune.bounceMs,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });
  }

  /** The little pointer under the panel, toward the BLASTER card. */
  private _pointer(holder: Phaser.GameObjects.Container): void {
    const { scene, layout: at } = this._c;
    const g = scene.add.graphics();
    const half = 22;
    const y = at.pointer.y;
    g.fillStyle(COLOUR.cloud, 1);
    g.lineStyle(OUTLINE_PX, COLOUR.ink, 1);
    g.fillTriangle(at.pointer.x - half, y - 12, at.pointer.x + half, y - 12, at.pointer.x, y + 8);
    g.strokeTriangle(at.pointer.x - half, y - 12, at.pointer.x + half, y - 12, at.pointer.x, y + 8);
    holder.add(g);
  }

  /** The NEW flag over the picture's top-left. */
  private _flag(holder: Phaser.GameObjects.Container): void {
    const { scene, layout: at } = this._c;
    const flag = scene.add
      .container(at.picture.x + FLAG.dx, at.picture.y + FLAG.dy)
      .setRotation(FLAG.tilt);
    const g = scene.add.graphics();
    g.fillStyle(COLOUR.grannyPink, 1);
    g.fillRoundedRect(-FLAG.width / 2, -FLAG.height / 2, FLAG.width, FLAG.height, 12);
    g.lineStyle(4, COLOUR.ink, 1);
    g.strokeRoundedRect(-FLAG.width / 2, -FLAG.height / 2, FLAG.width, FLAG.height, 12);
    const text = scene.add
      .text(0, 0, 'NEW', textStyle('bodyL', COLOUR_HEX.ink, COLOUR_HEX.cloud))
      .setOrigin(0.5);
    flag.add([g, text]);
    holder.add(flag);
  }

  private _dismiss(): void {
    if (this._pressed) return;
    this._c.onDismiss();
  }

  /** BUY pressed: the controls go and the bouncing stops, leaving the panel and the picture for the coins to land in. */
  private _settle(): void {
    this._c.scene.tweens.killTweensOf([this._holder, this._glow, this._buyButton]);
    this._holder.setY(0);
    for (const part of this._controls) (part as Phaser.GameObjects.Container).setVisible(false);
  }

  private _buy(): void {
    if (this._pressed) return;
    this._pressed = true;
    const { scene, reward, bank, layout: at } = this._c;
    this._c.onBegin();
    this._settle();
    pourCoins({
      scene,
      from: bank.at,
      to: at.picture,
      have: reward.have,
      price: reward.cost,
      setCounter: bank.set,
      depth: POUR_DEPTH,
      onDone: () => {
        if (!buyGunWithReveal(scene, reward.id, () => this._c.onDone())) this._c.onDone();
      },
    });
  }
}
