/**
 * travel/'s picture of the bus (lane 10): the painted side-view bus in one container standing on
 * the ground line (a baked stand-in until the picture lands), the next place's caged, sad
 * bandleader looking out of one window, the freed bandleader popping into another once aboard,
 * and a glow on the door while it waits. Nothing is a live Graphics: the stand-in and glow are baked.
 */

import type Phaser from 'phaser';

import { bandleaderFor } from '../../../entities/bandleader/bandleader.data';
import { addBaked, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { EASE } from '../../../utils/tween';
import { RESTORE_DEPTH } from '../restore.data';
import type { Point, Rect } from '../restore.types';
import {
  BUS_BODY,
  BUS_FALLBACK_KEY,
  BUS_HIT_PAD,
  BUS_WINDOWS,
  CAPTIVE_RATTLE,
  DOOR_GLOW,
  RIDER_POP_MS,
  WINDOW_FACE_SHARE,
} from './travel.data';
import { busBox, doorGlowAlpha, type BusLayout } from './travelTimeline';

const GLOW_KEY = 'restore_bus_door_glow';
const FALLBACK_HALF = { w: BUS_BODY.width / 8, h: BUS_BODY.height / 8 } as const;
const PINK = 0xff6ba8;
const CREAM = 0xf5f2e8;
const GLASS = 0x2a2c44;

/** Draws a plain bus (a quarter of the picture's size; shown stretched to it) for when the painted one is late. */
function bakeFallback(scene: Phaser.Scene): void {
  const q = 0.25;
  const ox = -BUS_BODY.width * q * 0.5;
  const oy = -BUS_BODY.height * q * 0.5;
  bakeGraphicsRect(scene, BUS_FALLBACK_KEY, FALLBACK_HALF.w, FALLBACK_HALF.h, (g) => {
    g.fillStyle(COLOUR.ink, 1);
    g.fillRoundedRect(ox + 12, oy + 40, 226, 130, 16);
    g.fillStyle(CREAM, 1);
    g.fillRoundedRect(ox + 16, oy + 44, 218, 55, 12);
    g.fillStyle(PINK, 1);
    g.fillRoundedRect(ox + 16, oy + 99, 218, 67, 10);
    g.fillStyle(GLASS, 1);
    for (const w of [BUS_WINDOWS.captive, BUS_WINDOWS.rider, BUS_WINDOWS.door]) {
      g.fillRoundedRect(ox + w.x * q, oy + w.y * q, w.w * q, Math.min(w.h, 100) * q, 5);
    }
    g.fillStyle(COLOUR.ink, 1);
    g.fillCircle(ox + 64, oy + 157, 19);
    g.fillCircle(ox + 190, oy + 157, 19);
  });
}

/** A soft gold rounded rectangle the size of the door, for its glow. */
function bakeGlow(scene: Phaser.Scene): void {
  const w = BUS_WINDOWS.door.w + DOOR_GLOW.grow * 2;
  const h = BUS_WINDOWS.door.h + DOOR_GLOW.grow * 2;
  bakeGraphicsRect(scene, GLOW_KEY, w / 8, h / 8, (g) => {
    const rings = 4;
    for (let i = 0; i < rings; i += 1) {
      const shrink = (i * w) / 8 / rings / 1.6;
      g.fillStyle(DOOR_GLOW.colour, 0.22);
      g.fillRoundedRect(
        -w / 8 + shrink,
        -h / 8 + shrink,
        w / 4 - shrink * 2,
        h / 4 - shrink * 2,
        14,
      );
    }
  });
}

export class BusView {
  readonly root: Phaser.GameObjects.Container;
  private readonly _body: Phaser.GameObjects.Image;
  private readonly _glow: Phaser.GameObjects.Image;
  private _captive: Phaser.GameObjects.Image | null = null;
  private _rider: Phaser.GameObjects.Image | null = null;
  private _glowAt = -1;
  private _hop = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _layout: BusLayout,
    private readonly _nextId: string | null,
    private readonly _freedId: string,
  ) {
    bakeFallback(_scene);
    bakeGlow(_scene);
    const s = _layout.scale;
    const ox = -BUS_BODY.width / 2;
    const oy = -BUS_BODY.groundY;
    this._body = _scene.add.image(ox, oy, BUS_FALLBACK_KEY).setOrigin(0, 0);
    this._body.setDisplaySize(BUS_BODY.width, BUS_BODY.height);
    const door = BUS_WINDOWS.door;
    this._glow = addBaked(_scene, GLOW_KEY)
      .setPosition(ox + door.x + door.w / 2, oy + door.y + door.h / 2)
      .setDisplaySize(door.w + DOOR_GLOW.grow * 2, door.h + DOOR_GLOW.grow * 2)
      .setAlpha(0)
      .setVisible(false);
    this.root = _scene.add.container(_layout.startX, _layout.groundY, [this._body, this._glow]);
    this.root.setScale(s).setDepth(RESTORE_DEPTH.bus);
    this.dress();
  }

  /** Puts on whatever pictures have arrived since: the painted body, the sad bandleader at its window. Safe to call again. */
  dress(): void {
    const scene = this._scene;
    if (scene.textures.exists(BUS_BODY.key)) {
      this._body.setTexture(BUS_BODY.key).setDisplaySize(BUS_BODY.width, BUS_BODY.height);
    }
    const next = this._nextId === null ? undefined : bandleaderFor(this._nextId);
    if (!this._captive && next && scene.textures.exists(next.sadKey)) {
      this._captive = this._face(next.sadKey, BUS_WINDOWS.captive);
    }
  }

  /** A bandleader's picture standing in a window (its feet on the window's sill). */
  private _face(
    key: string,
    w: { x: number; y: number; w: number; h: number },
  ): Phaser.GameObjects.Image {
    const image = this._scene.add.image(
      -BUS_BODY.width / 2 + w.x + w.w / 2,
      -BUS_BODY.groundY + w.y + w.h,
      key,
    );
    image.setOrigin(0.5, 1);
    image.setScale((w.h * WINDOW_FACE_SHARE) / image.height);
    this.root.add(image);
    this.root.bringToTop(this._glow);
    return image;
  }

  /** The bus's middle x, lifted `lift` px. */
  place(x: number, lift: number): void {
    this._hop = lift;
    this.root.setPosition(x, this._layout.groundY - lift);
  }

  /** The bus's box on screen, grown a little for a press. */
  hitBox(): Rect {
    const b = busBox(this._layout, this.root.x);
    return {
      x: b.x - BUS_HIT_PAD,
      y: b.y - BUS_HIT_PAD + this._hop,
      width: b.width + BUS_HIT_PAD * 2,
      height: b.height + BUS_HIT_PAD * 2,
    };
  }

  /** The foot of the door on screen: where the freed bandleader runs to. */
  doorFoot(): Point {
    const door = BUS_WINDOWS.door;
    const x = this.root.x + (door.x + door.w / 2 - BUS_BODY.width / 2) * this._layout.scale;
    return { x, y: this._layout.groundY };
  }

  /** The crying bandleader at its window rattles its cage-shaped sadness: a short shake. */
  rattle(): void {
    const face = this._captive;
    if (!face) return;
    this._scene.tweens.killTweensOf(face);
    face.setAngle(0);
    this._scene.tweens.add({
      targets: face,
      angle: { from: -CAPTIVE_RATTLE.degrees, to: CAPTIVE_RATTLE.degrees },
      duration: CAPTIVE_RATTLE.ms,
      yoyo: true,
      repeat: CAPTIVE_RATTLE.times,
      onComplete: () => face.setAngle(0),
    });
  }

  /** The freed bandleader (its happy picture) pops into its window; without a picture nothing shows. */
  popRider(): void {
    const key = bandleaderFor(this._freedId)?.spriteKey;
    if (!key || !this._scene.textures.exists(key) || this._rider) return;
    const rider = this._face(key, BUS_WINDOWS.rider);
    this._rider = rider;
    const rest = rider.scaleX;
    rider.setScale(0);
    this._scene.tweens.add({
      targets: rider,
      scale: rest,
      duration: RIDER_POP_MS,
      ease: EASE.bouncy,
    });
  }

  /** Glow on the door (pulsing) or off. */
  setGlow(on: boolean): void {
    this._glow.setVisible(on);
    if (!on) this._glow.setAlpha(0);
    this._glowAt = on ? 0 : -1;
  }

  /** Advances the door's pulse. */
  update(delta: number): void {
    if (this._glowAt < 0) return;
    this._glowAt += delta;
    this._glow.setAlpha(doorGlowAlpha(this._glowAt, DOOR_GLOW.periodMs, DOOR_GLOW.alpha));
  }

  destroy(): void {
    this._scene.tweens.killTweensOf([this._captive, this._rider].filter((i) => i !== null));
    this.root.destroy();
  }
}
