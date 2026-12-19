/**
 * The progress strip along the bottom of the ride: a window onto the journey's twenty-five places.
 * Rescued places show their bandleader animal in full colour; the place just completed is a gold
 * ring waiting for its animal to pop in (`stamp`, with a hop, a sparkle and a medal ring); the place
 * the bus is driving to is a plain empty ring that pulses gently (no picture in it); places further
 * on are small plain dim dots, the strip ending in dots when more lie beyond. Milestone places
 * (5, 10, 15, 20, 25) keep a thin gold outline on their ring or dot. Only the pictures of rescued
 * places are fetched. A little bus slides along as the real one drives; on arrival the badge ticks
 * up with a pop and a floating "+1".
 */

import Phaser from 'phaser';

import { BAKED_SCALE, addBaked, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { EASE } from '../../../utils/tween';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import { COMPLETE_ART } from './completeArt';
import { StripAnimals } from './StripAnimals';
import {
  badgeText,
  slotCountFor,
  slotLook,
  slotWidth,
  stripHasMore,
  stripSlots,
  type StripSlot,
} from './completeRules';
import { COMPLETE_DEPTH, SIZE, STRIP } from './complete.data';

const PLATE_ALPHA = 0.94;
const PLATE_RIM = 4;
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
  private readonly _count: number;
  private readonly _art: StripAnimals;
  private _gone = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    /** The number of the place just completed. */
    private readonly _n: number,
  ) {
    const width = view.right - view.left;
    this._count = slotCountFor(width);
    const slots = stripSlots(_n, this._count);
    this._slot = slotWidth(width, this._count);
    this._y = view.bottom - STRIP.fromBottom;
    this._art = new StripAnimals(_scene, this._y, this._slot);
    // The slots and the dots after them are centred together.
    const shift = stripHasMore(_n, this._count) ? (this._slot * STRIP.dotsSlots) / 2 : 0;
    const first = this._slot * ((slots.length - 1) / -2) - shift;
    const plateWidth =
      this._slot * slots.length +
      STRIP.platePad * 2 +
      (stripHasMore(_n, this._count) ? this._slot * STRIP.dotsSlots : 0);
    const plateKey = `complete-strip-${Math.round(plateWidth)}`;
    const plateHeight = this._slot + STRIP.platePad;
    bakeGraphicsRect(
      _scene,
      plateKey,
      plateWidth / 2 + PLATE_RIM,
      plateHeight / 2 + PLATE_RIM,
      (g) => {
        g.fillStyle(COLOUR.sunnyGold, 1);
        g.fillRoundedRect(
          -plateWidth / 2 - PLATE_RIM,
          -plateHeight / 2 - PLATE_RIM,
          plateWidth + PLATE_RIM * 2,
          plateHeight + PLATE_RIM * 2,
          plateHeight / 2 + PLATE_RIM,
        );
        g.fillStyle(COLOUR.ink, PLATE_ALPHA);
        g.fillRoundedRect(
          -plateWidth / 2,
          -plateHeight / 2,
          plateWidth,
          plateHeight,
          plateHeight / 2,
        );
      },
    );
    const plate = addBaked(_scene, plateKey)
      .setPosition(view.centreX, this._y)
      .setDepth(COMPLETE_DEPTH.strip);
    this._parts.push(plate);
    const firstNumber = slots[0]?.number ?? _n;
    for (const slot of slots) {
      const x = view.centreX + first + (slot.number - firstNumber) * this._slot;
      this._placed.push(this._add(slot, x));
    }
    if (stripHasMore(_n, this._count)) {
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
    this._fetchAnimals(slots);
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

  /** The completed place's animal pops into its slot (hop, sparkle, a medal ring) as the beat's medal lands. */
  stamp(number: number): void {
    const hit = this._placed.find((p) => p.slot.number === number);
    if (!hit) return;
    hit.ring?.destroy();
    hit.image.destroy();
    hit.ring = addBaked(this._scene, COMPLETE_ART.goldRing)
      .setPosition(hit.x, this._y)
      .setScale(BAKED_SCALE * this._art.scaled(1, 68))
      .setDepth(COMPLETE_DEPTH.strip + 2);
    this._scene.tweens.add({
      targets: hit.ring,
      scale: { from: hit.ring.scaleX * STRIP.ringFrom, to: hit.ring.scaleX },
      duration: STRIP.popMs,
      ease: EASE.bouncy,
    });
    hit.image = this._art.animal(hit.slot.placeId, hit.x, STRIP.animalShare);
    this._pop(hit.image);
    this._art.hop(hit.image);
    this._art.sparkle(hit.x);
    // The "N / 25" badge appears with the first animal (the beat has its own while it plays).
    this._plate.setVisible(true);
    this._text.setVisible(true);
    this._pop(this._plate, 1.2);
    this._pop(this._text, 1.2);
  }

  /** The little bus is `p` (0 to 1) of the way from the completed place's slot to the next. */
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
    this._bus.setVisible(false);
    this._plate.setVisible(true);
    this._text.setVisible(true);
    this._pop(next.image);
    this._text.setText(badgeText(this._n + 1));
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

  destroy(): void {
    this._gone = true;
    for (const p of this._placed) {
      this._scene.tweens.killTweensOf(p.image);
      p.image.destroy();
      p.ring?.destroy();
    }
    for (const part of this._parts) part.destroy();
    this._placed.length = 0;
    this._parts.length = 0;
  }

  private _add(slot: StripSlot, x: number): Placed {
    const depth = COMPLETE_DEPTH.strip + 1;
    const look = slotLook(slot);
    if (look === 'ring') return { slot, x, image: this._art.emptyRing(slot, x), ring: null };
    if (look === 'dot') return { slot, x, image: this._art.dot(slot, x), ring: null };
    const ring =
      slot.state === 'now' ? COMPLETE_ART.nowRing : slot.milestone ? COMPLETE_ART.goldRing : null;
    const ringImage = ring
      ? addBaked(this._scene, ring)
          .setPosition(x, this._y)
          .setScale(BAKED_SCALE * this._art.scaled(1, 68))
          .setDepth(depth)
      : null;
    // The place just completed waits (hidden) for its animal to pop in.
    const image =
      slot.state === 'now'
        ? this._art.generic(x).setVisible(false)
        : this._art.animal(slot.placeId, x, STRIP.animalShare);
    return { slot, x, image, ring: ringImage };
  }

  /** Fetches only the animals the strip shows in colour, then swaps their stand-ins for the pictures. */
  private _fetchAnimals(slots: readonly StripSlot[]): void {
    this._art.fetch(slots, () => {
      if (this._gone) return;
      for (const p of this._placed) {
        const stamped = p.slot.state === 'now' && p.image.visible;
        if (p.slot.state !== 'done' && !stamped) continue;
        const was = p.image;
        const fresh = this._art.animal(p.slot.placeId, p.x, STRIP.animalShare);
        if (fresh.texture === was.texture) {
          fresh.destroy();
          continue;
        }
        was.destroy();
        p.image = fresh;
      }
    });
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
