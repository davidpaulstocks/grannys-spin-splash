/**
 * The lite wheel, for a slow phone: one card in the middle that flips through the ring's worlds like
 * postcards under the same pointer, a card to a peg, driven by the same angle as the big wheel (so the
 * same pull, ticks, finishes and lengths). While the pegs fly by it changes card only a few times a
 * second, so nothing flickers. One card flipping forward; never a column of reels.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../../utils/bake';
import type { WheelNext } from '../../../../types/save';
import { bakePointer, painted, pictureOr } from '../wheelArt';
import {
  CARD_SWELL,
  TAU,
  landPop,
  nearest,
  relAngle,
  wheelLayout,
  type Screen,
  type WheelLayout,
} from '../upliftRules';
import type { DeckLike, DeckPhase } from '../WheelDeck';
import { DeckParts, type DeckCard } from './DeckParts';
import { pointerBend } from './finishRules';
import { LITE_CARD_MS, SPIN } from './spin.data';

export class LiteWheel implements DeckLike {
  readonly root: Phaser.GameObjects.Container;
  readonly layout: WheelLayout;
  private readonly _parts: DeckParts;
  private readonly _cards: DeckCard[];
  /** The painted pointer. */
  readonly pointer: Phaser.GameObjects.Image;
  private readonly _winner: number;
  private _up = -1;
  private _upAt = -1e9;

  constructor(
    private readonly _scene: Phaser.Scene,
    screen: Screen,
    private readonly _choice: WheelNext,
  ) {
    const ring = _choice.ring;
    const l = (this.layout = wheelLayout(screen, ring.length, true));
    this.root = _scene.add.container(0, 0);
    this._winner = Math.max(
      0,
      ring.findIndex((s) => s.id === _choice.id),
    );
    this._parts = new DeckParts(_scene, screen, l, this.root);
    this._cards = ring.map((s) => this._parts.card(s.id, s.gold));
    for (const c of this._cards)
      this.root.add(c.cont.setPosition(l.cx, l.cy - l.rc).setVisible(false));
    this._parts.names(ring.map((s) => s.id));
    this.pointer = _scene.add
      .image(
        l.cx,
        l.busY - l.busSize * 0.38,
        pictureOr(_scene, 'pointer', () => bakePointer(_scene, l.busSize)),
      )
      .setOrigin(0.5, 0.88);
    if (painted(_scene, 'pointer')) this.pointer.setDisplaySize(l.busSize, l.busSize);
    else this.pointer.setScale(BAKED_SCALE);
    this.root.add(this.pointer);
    this.update(0, 0, 'idle', 0);
  }

  warm(): void {
    // Only the ring's own names are ever shown, and they are made already.
  }

  update(
    angle: number,
    _spinK: number,
    phase: DeckPhase,
    landK: number,
    nowMs = 0,
    speed = 0,
  ): void {
    const n = this._choice.ring.length;
    const landed = phase === 'land' || phase === 'fly';
    const near = landed ? this._winner : nearest(n, angle);
    const fast = !landed && speed > SPIN.readablePerS;
    if (near !== this._up && (!fast || nowMs - this._upAt >= LITE_CARD_MS)) {
      this._cards[this._up]?.cont.setVisible(false);
      this._up = near;
      this._upAt = nowMs;
    }
    const c = this._cards[this._up];
    const rel = this._up === near ? relAngle(near, n, angle) : 0;
    // Edge on as the peg passes, flat with the card under the pointer.
    const flip =
      landed || fast ? 1 : Math.max(0.06, Math.cos((rel / (TAU / n / 2)) * (Math.PI / 2)));
    const swell = CARD_SWELL * (landed ? landPop(phase === 'land' ? landK : 1) : 1);
    const alpha = phase === 'fly' ? Math.max(0, 1 - landK) : 1;
    c?.cont
      .setVisible(true)
      .setAlpha(alpha)
      .setScale(swell, swell * flip);
    if (c) this._parts.light(c, true, 0xffffff, true);
    this._parts.title(fast ? null : (c?.shown ?? null), landed ? 1.05 : 1, alpha);
    this.pointer.setRotation(
      (painted(this._scene, 'pointer') ? Math.PI : 0) - 0.42 * pointerBend(angle, n),
    );
  }

  handOver(): void {
    this._cards[this._winner]?.cont.setVisible(false);
    this._parts.title(null, 1, 1);
  }

  destroy(): void {
    this.root.destroy();
  }
}
