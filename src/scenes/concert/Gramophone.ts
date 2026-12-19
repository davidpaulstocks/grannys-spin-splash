/**
 * The golden gramophone: an event calls it (never a clock) and it floats across the top of the Concert for ten seconds, BEHIND the
 * water like a fairground prize: a shot that reaches it (or a press, or a tap) pops it in a golden burst and opens a
 * small bubble where it popped (play goes on under it; it closes itself) with two buttons of the same size: a gold clapperboard "x2" (the video) and a white
 * close. Ignored, it floats away and the card never appears. The picture is baked; only its
 * position moves. Poki's rules: the rewarded button is gold with the clapper, never green, the
 * standard (close) button is beside it and as large, and nothing is granted without a video.
 */

import Phaser from 'phaser';

import { rewardedOffered } from '../../systems/funnel';
import type { InputManager } from '../../systems/InputManager';
import { createButton } from '../../ui/Button';
import { addBaked } from '../../utils/bake';
import { onViewChange, view } from '../../utils/view';
import {
  BADGE_DX,
  BADGE_DY,
  BADGE_SHARE,
  BUBBLE_BUTTON_GAP,
  BUBBLE_DEPTH,
  BUBBLE_GAP,
  BUBBLE_MARGIN,
  CARD_BUTTON_WIDTH,
  CARD_WIDTH,
  CARD_WAIT_MS,
  DOUBLE_COINS_FACTOR,
  GRAMOPHONE_BOB_MS,
  GRAMOPHONE_BOB_PX,
  GRAMOPHONE_DEPTH,
  GRAMOPHONE_FLOAT_MS,
  GRAMOPHONE_SIZE,
  GRAMOPHONE_TAP_RADIUS,
} from './gramophone.data';
import { CARD_KEY, ensureCard, ensureGramophone, GRAMOPHONE_KEY } from './gramophoneArt';
import { paintedFit } from './uiArt';
import { popGramophone } from './gramophonePop';
import type { GhostPort } from './wallBuy/GhostPort';
import { COLOUR_HEX } from '../../utils/colour';
import { textStyle } from '../../utils/typography';
import { bubbleCentre } from './gramophoneRules';
import { concertHudLayout } from './concertHudLayout';
import { laneAlpha, laneEdges, laneX, laneY, type TopRow } from './gramophoneLane';

/** The painted gramophone (halo and sparkles included) is this many times the drawn one's size. */
const PAINTED_GRAMOPHONE_SHARE = 1.5;

export class Gramophone {
  private readonly _image: Phaser.GameObjects.Image;
  private _card: Phaser.GameObjects.Container | null = null;
  private _cardMs = 0;
  private readonly _badge: Phaser.GameObjects.Text;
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
    private readonly _port: GhostPort,
    private readonly _topRow: () => TopRow | null = () => null,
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
    this._badge = _scene.add
      .text(
        0,
        0,
        `${DOUBLE_COINS_FACTOR}x`,
        textStyle('displayM', COLOUR_HEX.ink, COLOUR_HEX.sunnyGold),
      )
      .setOrigin(0.5)
      .setDepth(GRAMOPHONE_DEPTH + 1)
      .setVisible(false);
    _port.onFull = () => this._pop();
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
    // While the bubble is open the gramophone stays where it was tapped.
    if (this._card) return;
    if (floatMs === null) {
      this._image.setVisible(false);
      this._badge.setVisible(false);
      this._port.set(null, false);
      return;
    }
    if (!this._image.visible) rewardedOffered('gramophone', 'visible');
    const band = concertHudLayout(view).bandBottom;
    const t = floatMs / GRAMOPHONE_FLOAT_MS;
    const bob = Math.sin((time / GRAMOPHONE_BOB_MS) * Math.PI * 2) * GRAMOPHONE_BOB_PX;
    const baseY = laneY(band, this._image.displayHeight, this._topRow());
    const x = laneX(t, laneEdges(view, this._image.displayWidth, baseY, GRAMOPHONE_BOB_PX));
    const y = baseY + bob;
    this._image
      .setVisible(true)
      .setPosition(x, y)
      .setAlpha(laneAlpha(t))
      .setRotation(Math.sin(time / (GRAMOPHONE_BOB_MS * 0.7)) * 0.08);
    const w = this._image.displayWidth;
    this._badge
      .setVisible(true)
      .setAlpha(laneAlpha(t))
      .setPosition(x + w * BADGE_DX, y + w * BADGE_DY)
      .setScale((w * BADGE_SHARE) / this._badge.height);
    // It is a target: a shot, a press or the aim reaching it pops it (one hit is enough).
    this._port.set({ x, y, radius: GRAMOPHONE_TAP_RADIUS }, true);
  }

  /** One frame while the card is open: it puts itself away when nobody answers. */
  update(deltaMs: number): void {
    this._port.update(deltaMs);
    if (!this._card) return;
    this._cardMs += deltaMs;
    if (this._cardMs >= CARD_WAIT_MS) this.closeCard();
  }

  /** Puts the card away. */
  closeCard(): void {
    if (!this._card) return;
    this._card.destroy();
    this._card = null;
    this._image.setVisible(false);
    this._badge.setVisible(false);
  }

  /** The scene is going: nothing is left behind. */
  destroy(): void {
    this._stopView();
    this.closeCard();
    this._port.set(null, false);
    this._badge.destroy();
    this._image.destroy();
  }

  /** A hit: the burst, then the offer bubble where it popped. */
  private _pop(): void {
    if (this._card || !this._image.visible) return;
    popGramophone(this._scene, this._image.x, this._image.y, this._image.displayWidth);
    this._open();
    // It popped: only the burst and the bubble are left where it was.
    this._image.setVisible(false);
  }

  private _open(): void {
    if (this._card) return;
    this._port.set(null, false);
    this._badge.setVisible(false);
    rewardedOffered('gramophone', 'interact');
    this._onOpen();
    ensureCard(this._scene);
    this._cardMs = 0;
    const s = this._scene;
    const at = bubbleCentre(
      this._image.x,
      this._image.y,
      this._image.displayWidth,
      CARD_WIDTH,
      BUBBLE_GAP,
      view.left,
      view.right,
      BUBBLE_MARGIN,
    );
    const card = s.add.container(at.x, at.y).setDepth(BUBBLE_DEPTH);
    const offset = CARD_BUTTON_WIDTH / 2 + BUBBLE_BUTTON_GAP / 2;
    const gold = createButton(s, {
      x: -offset,
      y: 0,
      label: `x${DOUBLE_COINS_FACTOR}`,
      showClapperIcon: true,
      variant: 'reward',
      size: 'sm',
      minWidth: CARD_BUTTON_WIDTH,
      pointerGuard: this._input,
      onClick: () => {
        this.closeCard();
        this._onAccept();
      },
    });
    const close = createButton(s, {
      x: offset,
      y: 0,
      label: '',
      icon: 'cross',
      variant: 'secondary',
      size: 'sm',
      minWidth: CARD_BUTTON_WIDTH,
      pointerGuard: this._input,
      onClick: () => this.closeCard(),
    });
    card.add([addBaked(s, CARD_KEY), gold, close]);
    this._card = card;
    card.setScale(0.6).setAlpha(0);
    s.tweens.add({ targets: card, scale: 1, alpha: 1, duration: 180, ease: 'Back.easeOut' });
  }
}
