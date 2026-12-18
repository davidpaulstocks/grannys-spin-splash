/**
 * The golden gramophone: an event calls it (never a clock) and it floats across the top of the Concert for ten seconds. A tap opens a
 * small card with two buttons of the same size: a gold clapperboard "x2" (the video) and a white
 * close. Ignored, it floats away and the card never appears. The picture is baked; only its
 * position moves. Poki's rules: the rewarded button is gold with the clapper, never green, the
 * standard (close) button is beside it and as large, and nothing is granted without a video.
 */

import Phaser from 'phaser';

import { rewardedOffered } from '../../systems/funnel';
import type { InputManager } from '../../systems/InputManager';
import { createButton } from '../../ui/Button';
import { addBaked } from '../../utils/bake';
import { COLOUR_HEX } from '../../utils/colour';
import { textStyle } from '../../utils/typography';
import { onViewChange, view } from '../../utils/view';
import {
  CARD_BUTTON_WIDTH,
  CARD_HEIGHT,
  CARD_WIDTH,
  CARD_WAIT_MS,
  DOUBLE_COINS_FACTOR,
  DOUBLE_COINS_MS,
  GRAMOPHONE_BAND_GAP,
  GRAMOPHONE_BOB_MS,
  GRAMOPHONE_BOB_PX,
  GRAMOPHONE_DEPTH,
  GRAMOPHONE_FLOAT_MS,
  GRAMOPHONE_SIZE,
  GRAMOPHONE_TAP_RADIUS,
} from './gramophone.data';
import { CARD_KEY, ensureCard, ensureGramophone, GRAMOPHONE_KEY } from './gramophoneArt';
import { paintedFit, uiKey } from './uiArt';
import { floatX, floatY } from './gramophoneRules';
import { concertHudLayout } from './concertHudLayout';

const CARD_BUTTON_Y = CARD_HEIGHT / 2 - 78;
const CARD_BUTTON_GAP = 24;
const CARD_TITLE_Y = -CARD_HEIGHT / 2 + 64;
const CARD_SUB_Y = -CARD_HEIGHT / 2 + 128;
const SECONDS = 1000;

/** The painted gramophone (halo and sparkles included) is this many times the drawn one's size. */
const PAINTED_GRAMOPHONE_SHARE = 1.5;

export class Gramophone {
  private readonly _image: Phaser.GameObjects.Image;
  private _card: Phaser.GameObjects.Container | null = null;
  private _cardMs = 0;
  private _stopView: () => void;

  /**
   * @param onAccept called when the player taps the gold button; the owner asks for the video
   * @param onOpen called when the card opens (the gramophone itself goes away at that moment)
   */
  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _input: InputManager,
    private readonly _onAccept: () => void,
    private readonly _onOpen: () => void,
  ) {
    const painted = paintedFit(_scene, 'gramophone', GRAMOPHONE_SIZE * PAINTED_GRAMOPHONE_SHARE);
    if (!painted) ensureGramophone(_scene);
    this._image = (painted ?? addBaked(_scene, GRAMOPHONE_KEY))
      .setDepth(GRAMOPHONE_DEPTH)
      .setVisible(false);
    // A hit circle is measured from the picture's top-left corner, in texture pixels.
    const grow = 1 / this._image.scaleX;
    this._image.setInteractive({
      hitArea: new Phaser.Geom.Circle(
        this._image.width / 2,
        this._image.height / 2,
        GRAMOPHONE_TAP_RADIUS * grow,
      ),
      hitAreaCallback: Phaser.Geom.Circle.Contains,
      useHandCursor: true,
    });
    this._image.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this._input.claimPointer(pointer.id);
      this._open();
    });
    this._image.on('pointerup', (pointer: Phaser.Input.Pointer) =>
      this._input.releasePointer(pointer.id),
    );
    this._stopView = onViewChange(() => this.closeCard());
  }

  /** True while the gramophone is on screen. */
  get floating(): boolean {
    return this._image.visible;
  }

  /** True while the card is open. */
  get cardOpen(): boolean {
    return this._card !== null;
  }

  /** Floats it at `floatMs` into its ten seconds, or takes it away when null. */
  float(floatMs: number | null, time: number): void {
    if (floatMs === null) {
      this._image.setVisible(false);
      return;
    }
    if (!this._image.visible) rewardedOffered('gramophone', 'visible');
    const band = concertHudLayout(view).bandBottom;
    const x = floatX(floatMs / GRAMOPHONE_FLOAT_MS, view.left, view.right, GRAMOPHONE_SIZE);
    const bob = Math.sin((time / GRAMOPHONE_BOB_MS) * Math.PI * 2) * GRAMOPHONE_BOB_PX;
    this._image
      .setVisible(true)
      .setPosition(
        x,
        floatY(band, this._image.displayHeight, GRAMOPHONE_BOB_PX, GRAMOPHONE_BAND_GAP) + bob,
      )
      .setRotation(Math.sin(time / (GRAMOPHONE_BOB_MS * 0.7)) * 0.08);
  }

  /** One frame while the card is open: it puts itself away when nobody answers. */
  update(deltaMs: number): void {
    if (!this._card) return;
    this._cardMs += deltaMs;
    if (this._cardMs >= CARD_WAIT_MS) this.closeCard();
  }

  /** Puts the card away. */
  closeCard(): void {
    this._card?.destroy();
    this._card = null;
  }

  /** The scene is going: nothing is left behind. */
  destroy(): void {
    this._stopView();
    this.closeCard();
    this._image.destroy();
  }

  private _open(): void {
    if (this._card) return;
    rewardedOffered('gramophone', 'interact');
    this._image.setVisible(false);
    this._onOpen();
    ensureCard(this._scene);
    this._cardMs = 0;
    const s = this._scene;
    const card = s.add.container(view.centreX, view.centreY - 40).setDepth(GRAMOPHONE_DEPTH + 5);
    const title = s.add
      .text(
        0,
        CARD_TITLE_Y,
        `x${DOUBLE_COINS_FACTOR}`,
        textStyle('displayL', COLOUR_HEX.ink, COLOUR_HEX.cloud),
      )
      .setOrigin(0.5);
    const sub = s.add
      .text(
        0,
        CARD_SUB_Y,
        `${DOUBLE_COINS_MS / SECONDS} s`,
        textStyle('menuBody', COLOUR_HEX.ink, COLOUR_HEX.cloud),
      )
      .setOrigin(0.5);
    const offset = CARD_BUTTON_WIDTH / 2 + CARD_BUTTON_GAP / 2;
    const gold = createButton(s, {
      x: -offset,
      y: CARD_BUTTON_Y,
      label: `x${DOUBLE_COINS_FACTOR}`,
      showClapperIcon: true,
      variant: 'reward',
      size: 'lg',
      minWidth: CARD_BUTTON_WIDTH,
      pointerGuard: this._input,
      onClick: () => {
        this.closeCard();
        this._onAccept();
      },
    });
    const close = createButton(s, {
      x: offset,
      y: CARD_BUTTON_Y,
      label: '',
      icon: 'cross',
      variant: 'secondary',
      size: 'lg',
      minWidth: CARD_BUTTON_WIDTH,
      pointerGuard: this._input,
      onClick: () => this.closeCard(),
    });
    card.add([this._cardFrame(), title, sub, gold, close]);
    this._card = card;
    card.setScale(0.6).setAlpha(0);
    s.tweens.add({ targets: card, scale: 1, alpha: 1, duration: 220, ease: 'Back.easeOut' });
  }

  /** The offer card's frame: the painted parchment, or the baked stand-in. */
  private _cardFrame(): Phaser.GameObjects.Image {
    const painted = uiKey(this._scene, 'offer_card');
    if (!painted) return addBaked(this._scene, CARD_KEY);
    return this._scene.add.image(0, 0, painted).setDisplaySize(CARD_WIDTH, CARD_HEIGHT);
  }
}
