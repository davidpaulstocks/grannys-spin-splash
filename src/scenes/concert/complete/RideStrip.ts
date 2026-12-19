/**
 * The progress strip along the bottom of the ride: a window onto the journey's twenty-five places.
 * Places behind the one just restored wear their medals, the place just restored is a gold ring
 * waiting for its medal to land (`stamp`), the place the bus is driving to is ringed, and the
 * places further on are pencil-sketch silhouettes fading toward the horizon, the strip ending in
 * dots when more lie beyond. A little bus slides along it as the real one drives; on arrival the
 * next slot lights, and the "N / 25" badge ticks up with a pop and a floating "+1".
 * Every picture is baked; the strip does nothing per frame.
 */

import Phaser from 'phaser';

import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { BAKED_SCALE, addBaked, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { EASE } from '../../../utils/tween';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import { COMPLETE_ART, SILHOUETTES } from './completeArt';
import {
  badgeText,
  medalColourName,
  slotWidth,
  stripHasMore,
  stripSlots,
  type StripSlot,
} from './completeRules';
import { COMPLETE_DEPTH, SIZE, STRIP } from './complete.data';

const PLATE_ALPHA = 0.82;
const BUS_LIFT = 0.62;

interface Placed {
  readonly slot: StripSlot;
  readonly x: number;
  image: Phaser.GameObjects.Image;
  ring: Phaser.GameObjects.Image | null;
}

export class RideStrip {
  private readonly _placed: Placed[] = [];
  private readonly _parts: Phaser.GameObjects.GameObject[] = [];
  private readonly _bus: Phaser.GameObjects.Image;
  private readonly _plate: Phaser.GameObjects.Image;
  private readonly _text: Phaser.GameObjects.Text;
  private readonly _y: number;
  private readonly _slot: number;
  private _shown: number;

  constructor(
    private readonly _scene: Phaser.Scene,
    /** The number of the place just restored. */
    private readonly _n: number,
  ) {
    this._shown = _n;
    const slots = stripSlots(_n);
    this._slot = slotWidth(view.right - view.left);
    this._y = view.bottom - STRIP.fromBottom;
    // The slots and the dots after them are centred together.
    const shift = stripHasMore(_n) ? (this._slot * STRIP.dotsSlots) / 2 : 0;
    const first = this._slot * ((slots.length - 1) / -2) - shift;
    const plateWidth =
      this._slot * slots.length +
      STRIP.platePad * 2 +
      (stripHasMore(_n) ? this._slot * STRIP.dotsSlots : 0);
    const plateKey = `complete-strip-${Math.round(plateWidth)}`;
    const plateHeight = this._slot + STRIP.platePad;
    bakeGraphicsRect(_scene, plateKey, plateWidth / 2, plateHeight / 2, (g) => {
      g.fillStyle(COLOUR.ink, PLATE_ALPHA);
      g.fillRoundedRect(
        -plateWidth / 2,
        -plateHeight / 2,
        plateWidth,
        plateHeight,
        plateHeight / 2,
      );
    });
    const plate = addBaked(_scene, plateKey)
      .setPosition(view.centreX, this._y)
      .setDepth(COMPLETE_DEPTH.strip);
    this._parts.push(plate);
    const firstNumber = slots[0]?.number ?? _n;
    for (const slot of slots) {
      const x = view.centreX + first + (slot.number - firstNumber) * this._slot;
      this._placed.push(this._add(slot, x));
    }
    if (stripHasMore(_n)) {
      const lastX = view.centreX + first + (slots.length - 1) * this._slot;
      const dots = _scene.add
        .text(
          lastX + this._slot * 0.85,
          this._y,
          '...',
          textStyle('displayM', COLOUR_HEX.cloud, COLOUR_HEX.ink),
        )
        .setOrigin(0.5)
        .setAlpha(STRIP.minFade + 0.2)
        .setDepth(COMPLETE_DEPTH.strip + 1);
      this._parts.push(dots);
    }
    this._bus = addBaked(_scene, COMPLETE_ART.bus)
      .setDepth(COMPLETE_DEPTH.strip + 3)
      .setVisible(false);
    this._parts.push(this._bus);
    const badgeY = this._y - STRIP.badgeRise;
    this._plate = addBaked(_scene, COMPLETE_ART.badge)
      .setPosition(view.centreX, badgeY)
      .setDepth(COMPLETE_DEPTH.strip)
      .setVisible(false);
    this._parts.push(this._plate);
    this._text = _scene.add
      .text(
        view.centreX,
        badgeY,
        badgeText(_n),
        textStyle('displayM', COLOUR_HEX.ink, COLOUR_HEX.ink),
      )
      .setOrigin(0.5)
      .setDepth(COMPLETE_DEPTH.strip + 1)
      .setVisible(false);
    this._parts.push(this._text);
  }

  /** The centre of place `number`'s slot on the screen, or null when the strip does not show it. */
  slotPoint(number: number): { x: number; y: number } | null {
    const hit = this._placed.find((p) => p.slot.number === number);
    return hit ? { x: hit.x, y: this._y } : null;
  }

  /** The restored place's medal lands in its slot with a pop. */
  stamp(number: number): void {
    const hit = this._placed.find((p) => p.slot.number === number);
    if (!hit) return;
    hit.ring?.destroy();
    hit.ring = null;
    hit.image.destroy();
    hit.image = this._medal(number, hit.x);
    this._pop(hit.image);
    // The "N / 25" badge appears with the first medal (the beat has its own while it plays).
    this._plate.setVisible(true);
    this._text.setVisible(true);
    this._pop(this._plate, 1.2);
    this._pop(this._text, 1.2);
  }

  /** The little bus is `p` (0 to 1) of the way from the restored place's slot to the next. */
  setRide(p: number): void {
    const from = this.slotPoint(this._n);
    const to = this.slotPoint(this._n + 1);
    if (!from || !to) return;
    const t = Math.min(1, Math.max(0, p));
    this._bus
      .setVisible(true)
      .setPosition(from.x + (to.x - from.x) * t, this._y - this._slot * BUS_LIFT);
  }

  /** The bus has arrived: the next place lights up, the badge ticks to its number and a "+1" floats away. */
  arrive(): void {
    const next = this._placed.find((p) => p.slot.number === this._n + 1);
    if (!next) return;
    this._shown = this._n + 1;
    this._bus.setVisible(false);
    this._plate.setVisible(true);
    this._text.setVisible(true);
    next.image.setAlpha(1).setTint(COLOUR.sunnyGold);
    this._pop(next.image);
    this._text.setText(badgeText(this._shown));
    this._pop(this._text, 1.25);
    const plus = this._scene.add
      .text(
        view.centreX + SIZE.badgeWidth / 2,
        this._y - STRIP.badgeRise,
        '+1',
        textStyle('displayM', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink),
      )
      .setOrigin(0.5)
      .setDepth(COMPLETE_DEPTH.strip + 2);
    this._parts.push(plus);
    this._scene.tweens.add({
      targets: plus,
      y: plus.y - STRIP.plusRise,
      alpha: 0,
      duration: STRIP.plusMs,
      ease: EASE.standardOut,
      onComplete: () => plus.destroy(),
    });
  }

  /** The number the badge shows now. */
  get shown(): number {
    return this._shown;
  }

  destroy(): void {
    for (const p of this._placed) {
      p.image.destroy();
      p.ring?.destroy();
    }
    for (const part of this._parts) part.destroy();
    this._placed.length = 0;
    this._parts.length = 0;
  }

  private _add(slot: StripSlot, x: number): Placed {
    const depth = COMPLETE_DEPTH.strip + 1;
    if (slot.state === 'done') return { slot, x, image: this._medal(slot.number, x), ring: null };
    const kind = MAP_PLACES.findIndex((p) => p.id === slot.placeId) % SILHOUETTES;
    const image = addBaked(this._scene, COMPLETE_ART.silhouette(kind))
      .setPosition(x, this._y)
      .setAlpha(slot.alpha)
      .setScale(BAKED_SCALE * this._shownScale(STRIP.silhouetteShare, 56))
      .setDepth(depth);
    const ring =
      slot.state === 'sketch'
        ? null
        : addBaked(this._scene, COMPLETE_ART.nowRing)
            .setPosition(x, this._y)
            .setScale(BAKED_SCALE * this._shownScale(1, 68))
            .setDepth(depth);
    if (slot.state === 'now') image.setVisible(false);
    return { slot, x, image, ring };
  }

  private _medal(number: number, x: number): Phaser.GameObjects.Image {
    return addBaked(this._scene, COMPLETE_ART.medal(medalColourName(number)))
      .setPosition(x, this._y)
      .setScale(BAKED_SCALE * this._shownScale(STRIP.medalShare, SIZE.medalHalf * 2))
      .setDepth(COMPLETE_DEPTH.strip + 1);
  }

  /** The scale (relative to a baked picture's own size) that makes it `share` of a slot wide. */
  private _shownScale(share: number, drawn: number): number {
    return (this._slot * share) / drawn;
  }

  private _pop(
    target: Phaser.GameObjects.Image | Phaser.GameObjects.Text,
    by: number = STRIP.popScale,
  ): void {
    const base = target.scaleX;
    this._scene.tweens.add({
      targets: target,
      scale: { from: base * by, to: base },
      duration: STRIP.popMs,
      ease: EASE.bouncy,
    });
  }
}
