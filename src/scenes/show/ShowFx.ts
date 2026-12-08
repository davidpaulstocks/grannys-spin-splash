/**
 * What a musician's state looks like in the Show, as pictures that are baked and pooled: its
 * picture and disc fade toward the sketch's grey as its charge falls, a puff of steam rises when
 * it drops out of full speed, and when it reaches full speed for the first time since it fell
 * silent it joins the band with a burst: the picture pops to 1.45 times its size and settles, a
 * thin gold ring bursts out to 1.8 radii at most (never past halfway to a neighbour), its patch of colour surges, and five notes fly
 * up. Joins that come together are staggered (`fxRules.joinTime`) so each reads as its own burst.
 */

import Phaser from 'phaser';

import type { Spinner } from '../../entities/spinner/Spinner';
import { InstrumentMount } from '../../entities/spinner/InstrumentMount';
import { ensureNoteTextures, NOTE_TEXTURE } from '../../ui/noteShapes';
import { BAKED_SCALE, bakeGraphics } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { EASE } from '../../utils/tween';
import type { ColourBloom } from './ColourBloom';
import { burstReach, drynessFor, JoinWatch, joinTime } from './fxRules';
import { SpinnerState } from '../../entities/spinner/spinner.types';
import { MAX_SPINNER_SPEED } from '../../entities/spinner/spinner.data';

const KEY = { ring: 'show-fx-ring', steam: 'show-fx-steam' } as const;
/** The ring texture's radius, px; the burst grows it to this many instrument radii. */
const RING_RADIUS = 40;
const RING_OUTLINE = 3;
const RING_STROKE = 4;
const RING_MS = 320;
const RING_POOL = 12;
/** The ring starts just outside the instrument. */
const RING_START_RADII = 1.05;
/** The pop: how big the picture swells and how long it takes to settle. */
const POP = { from: 1.45, ms: 350 } as const;
const NOTES = { count: 5, rise: 130, spread: 70, ms: 900, pool: 20, scale: 0.55 } as const;
const NOTE_SHAPES = [
  NOTE_TEXTURE.crotchet,
  NOTE_TEXTURE.quaver,
  NOTE_TEXTURE.semiquaver,
  NOTE_TEXTURE.pair,
  NOTE_TEXTURE.clef,
] as const;
const NOTE_TINTS = [
  COLOUR.sunnyGold,
  COLOUR.grannyPink,
  COLOUR.waterBlue,
  COLOUR.mintGreen,
] as const;
/** The steam puff: its size, how far it rises, its life, and the pool. */
const STEAM = { radius: 14, rise: 60, ms: 700, pool: 10, scaleTo: 1.9, alpha: 0.85 } as const;
const DEPTH = 40;
/** A burst at a free point swells its ring to this many times the body's radius. */
const BURST_AT_REACH = 1.6;

/** What the effects need from the scene. */
export interface ShowFxDeps {
  readonly scene: Phaser.Scene;
  readonly spinners: () => readonly Spinner[];
  readonly bloom: () => ColourBloom | null;
}

/** A pool of images shown once each and handed out again. */
class ImagePool {
  private readonly _items: Phaser.GameObjects.Image[] = [];
  private _next = 0;

  constructor(scene: Phaser.Scene, size: number, texture: string, scale: number, depth: number) {
    for (let i = 0; i < size; i++) {
      this._items.push(
        scene.add.image(0, 0, texture).setScale(scale).setDepth(depth).setVisible(false),
      );
    }
  }

  /** The next image, taken from the oldest in use if all are busy. */
  take(): Phaser.GameObjects.Image {
    const image = this._items[this._next++ % this._items.length] as Phaser.GameObjects.Image;
    image.scene.tweens.killTweensOf(image);
    return image.setVisible(true);
  }
}

export class ShowFx {
  private readonly _dry = new Map<Spinner, number>();
  private readonly _joins = new JoinWatch<Spinner>();
  private readonly _rings: ImagePool;
  private readonly _steam: ImagePool;
  private readonly _notes: ImagePool;
  private _lastBurstAt = -Infinity;

  constructor(private readonly _d: ShowFxDeps) {
    const scene = _d.scene;
    bakeGraphics(scene, KEY.ring, RING_RADIUS + RING_OUTLINE, (g) => {
      g.lineStyle(RING_STROKE + RING_OUTLINE * 2, COLOUR.ink, 1);
      g.strokeCircle(0, 0, RING_RADIUS);
      g.lineStyle(RING_STROKE, COLOUR.sunnyGold, 1);
      g.strokeCircle(0, 0, RING_RADIUS);
    });
    bakeGraphics(scene, KEY.steam, STEAM.radius * 2, (g) => {
      g.fillStyle(COLOUR.cloud, 1);
      g.fillCircle(-STEAM.radius * 0.7, 2, STEAM.radius * 0.75);
      g.fillCircle(STEAM.radius * 0.7, 2, STEAM.radius * 0.75);
      g.fillCircle(0, -STEAM.radius * 0.5, STEAM.radius);
    });
    ensureNoteTextures(scene);
    this._rings = new ImagePool(scene, RING_POOL, KEY.ring, BAKED_SCALE, DEPTH);
    this._steam = new ImagePool(scene, STEAM.pool, KEY.steam, BAKED_SCALE, DEPTH);
    this._notes = new ImagePool(scene, NOTES.pool, NOTE_SHAPES[0], NOTES.scale, DEPTH);
  }

  /** One frame: fades each musician toward grey as its charge falls, and fires a join burst for each that has just reached full speed. */
  update(time: number, enabled: boolean): void {
    const band = this._d.spinners();
    band.forEach((spinner, seat) => {
      const dry = drynessFor(spinner.playingSpeed / MAX_SPINNER_SPEED);
      if (this._dry.get(spinner) !== dry) {
        this._dry.set(spinner, dry);
        for (const child of spinner.list) {
          if (child instanceof InstrumentMount) child.setDryness(dry);
          else if (child instanceof Phaser.GameObjects.Image && child.blendMode === 0) {
            child.setTint(
              Phaser.Display.Color.GetColor(255 - dry * 70, 255 - dry * 70, 255 - dry * 66),
            );
          }
        }
      }
      const atFull = spinner.playingState === SpinnerState.FULL;
      if (this._joins.look(spinner, spinner.playingSpeed, atFull) && enabled) {
        const at = joinTime(time, this._lastBurstAt);
        this._lastBurstAt = at;
        this._d.scene.time.delayedCall(Math.max(0, at - time), () => this._join(spinner, seat));
      }
    });
  }

  /** A musician has dropped out of full speed: a puff of steam rises from it. */
  steam(spinner: Spinner): void {
    const puff = this._steam.take().setPosition(spinner.x, spinner.y - spinner.def.r * 0.6);
    puff.setAlpha(STEAM.alpha).setScale(BAKED_SCALE);
    this._d.scene.tweens.add({
      targets: puff,
      y: puff.y - STEAM.rise,
      alpha: 0,
      scale: BAKED_SCALE * STEAM.scaleTo,
      duration: STEAM.ms,
      ease: EASE.standardOut,
      onComplete: () => puff.setVisible(false),
    });
  }

  private _join(spinner: Spinner, seat: number): void {
    const scene = this._d.scene;
    if (!spinner.active) return;
    for (const child of spinner.list) {
      if (child instanceof InstrumentMount) {
        child.popScale = POP.from;
        scene.tweens.add({ targets: child, popScale: 1, duration: POP.ms, ease: EASE.bouncy });
      }
    }
    const radius = spinner.def.r * spinner.scaleX;
    const neighbours = this._d
      .spinners()
      .filter((s) => s !== spinner && s.active)
      .map((s) => ({ dx: s.x - spinner.x, dy: s.y - spinner.y, r: s.def.r * s.scaleX }));
    const reach = burstReach(radius, neighbours);
    this._d.bloom()?.surge(seat, scene.time.now);
    this._burst(spinner.x, spinner.y, radius, reach);
  }

  /** A ring and five notes at any point (the bandleader's pop, a Dry-ling's goodbye): `radius` is the body's, `reach` how far the ring swells. */
  burstAt(x: number, y: number, radius: number): void {
    this._burst(x, y, radius, radius * BURST_AT_REACH);
  }

  private _burst(x: number, y: number, radius: number, reach: number): void {
    const scene = this._d.scene;
    const ring = this._rings.take().setPosition(x, y).setAlpha(1);
    ring.setScale(BAKED_SCALE * ((radius * RING_START_RADII) / RING_RADIUS));
    scene.tweens.add({
      targets: ring,
      scale: BAKED_SCALE * (reach / RING_RADIUS),
      alpha: 0,
      duration: RING_MS,
      ease: EASE.standardOut,
      onComplete: () => ring.setVisible(false),
    });
    for (let i = 0; i < NOTES.count; i++) {
      const dx = ((i + 0.5) / NOTES.count - 0.5) * 2 * NOTES.spread;
      const note = this._notes
        .take()
        .setTexture(NOTE_SHAPES[i % NOTE_SHAPES.length] ?? NOTE_TEXTURE.crotchet)
        .setTint(NOTE_TINTS[i % NOTE_TINTS.length] ?? COLOUR.sunnyGold)
        .setPosition(x, y - radius * 0.4)
        .setAlpha(1)
        .setScale(NOTES.scale);
      scene.tweens.add({
        targets: note,
        x: x + dx,
        y: y - radius - NOTES.rise * (0.7 + (0.3 * ((i * 7) % 5)) / 4),
        alpha: 0,
        duration: NOTES.ms,
        delay: i * 40,
        ease: EASE.standardOut,
        onComplete: () => note.setVisible(false),
      });
    }
  }
}
