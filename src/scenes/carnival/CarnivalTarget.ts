/** One thing on the carnival wall: a painted visitor or instrument with a behaviour, health and juice. */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { makeTransform } from './transformFor';
import { startFlight, stepFlight, type FlightState } from './targetFlight';
import { dyingLook, tintFor } from './targetLook';
import { leaderKey } from './carnivalLoad';
import { TargetTransform } from './TargetTransform';
import { dyingShare } from './tempo/tempoState';
import { VISITOR_ART_FACES_LEFT } from '../../entities/visitor/visitorArt.data';
import { BAKED_SCALE } from '../../utils/bake';
import { view } from '../../utils/view';
import { ART } from './carnivalArt';
import {
  FLASH_MS,
  HIT_SHARE,
  KNOCK_PX,
  MIN_HIT_RADIUS,
  PORTRAIT_SIZE_SCALE,
  SQUASH_AMOUNT,
  SQUASH_DECAY_PER_S,
} from './carnival.data';
import {
  GHOST_SOLID,
  ghostAlpha,
  spawnMotion,
  stepMotion,
  type Bounds,
  type Motion,
  type Rng,
} from './behaviours';
import type { Reaction } from './reactions.data';
import { TRAIL_EVERY_S } from './reactions.data';
import type { TargetDef } from './targets.data';

export type TargetState = 'live' | 'flung' | 'dying';

const DEPTH = 10;
const WOBBLE_MS = 380;

/** The scale that draws `key`'s longest side at `size` px. */
function fitScale(scene: Phaser.Scene, key: string, size: number): number {
  const frame = scene.textures.getFrame(key);
  return size / Math.max(1, Math.max(frame.width, frame.height));
}

let nextId = 1;

export class CarnivalTarget {
  /** Unique among targets (a bolt remembers what it has hit by this). */
  readonly id = nextId++;
  readonly image: Phaser.GameObjects.Image;
  readonly bag: Phaser.GameObjects.Image | null;
  readonly m: Motion;
  hp: number;
  readonly maxHp: number;
  shield: number;
  state: TargetState = 'live';
  alive = true;
  /** Seconds a chime-silenced instrument stays quiet; blockers set it on their host. */
  silenceMs = 0;
  /** The instrument a blocker sits on; the blocker on an instrument. */
  host: CarnivalTarget | null = null;
  blockedBy: CarnivalTarget | null = null;
  /** Coins a thief is carrying away. */
  loot = 0;
  isBoss = false;
  tell = false;
  /** Extra looks applied at the end of every place() (a boss's swing, sag and wet tint). */
  onPlace: ((img: Phaser.GameObjects.Image) => void) | null = null;
  charge = 0;
  /** A singer that has had its fill: it holds its showpiece pose. */
  drenched = false;
  readonly size: number;
  baseScale: number;
  /** The code transform layer (singers and tough characters); null for one-hit ones. */
  readonly tf: TargetTransform | null;
  hits = 0;
  private _key: string;
  private _squash = 0;
  private _flash = 0;
  private _wobble = 0;
  private _knockX = 0;
  private _knockY = 0;
  private _rot = 0;
  private _flight: FlightState | null = null;
  private _reaction: Reaction = 'pop';
  private _stateMs = 0;
  private _trailClock = 0;
  private readonly _facesLeft: boolean;
  /** Targets this flying body has already knocked. */
  readonly knocked = new Set<CarnivalTarget>();
  /** Set by the field for the effects layer: asks for a trail puff at (x, y). */
  onTrail: ((x: number, y: number) => void) | null = null;

  constructor(
    readonly scene: Phaser.Scene,
    readonly def: TargetDef,
    bounds: Bounds,
    rng: Rng,
    readonly speedScale: number,
    hpScale: number,
    hpOverride?: number,
  ) {
    this.size = def.size * (view.portrait ? PORTRAIT_SIZE_SCALE : 1);
    const key =
      def.art.type === 'visitor' ? SPRITE_KEYS.visitor(def.art.id) : leaderKey(def.art.id);
    const have = scene.textures.exists(key);
    this.image = scene.add.image(0, 0, have ? key : ART.blades).setDepth(DEPTH);
    this.baseScale = have ? fitScale(scene, key, this.size) : this.size / 190;
    this.image.setScale(this.baseScale);
    this._key = key;
    this._facesLeft = def.art.type === 'visitor' && VISITOR_ART_FACES_LEFT.includes(def.art.id);
    this.bag =
      def.kind === 'thief'
        ? scene.add
            .image(0, 0, ART.bag)
            .setDepth(DEPTH + 1)
            .setScale(BAKED_SCALE)
            .setVisible(false)
        : null;
    this.maxHp = hpOverride ?? Math.max(1, Math.ceil(def.hp * hpScale));
    this.hp = this.maxHp;
    this.tf = hpOverride === undefined ? makeTransform(scene, def, key, this.maxHp) : null;
    if (this.tf) this._swap(this.tf.initialKey((k) => scene.textures.exists(k)));
    this.shield = def.shield;
    this.m = spawnMotion(def.behaviour, this.size, def.speed * speedScale, bounds, rng);
    this.place();
  }

  /** The hit circle's radius, px: a share of the size, never tiny. */
  get hitRadius(): number {
    return Math.max(MIN_HIT_RADIUS, this.size * HIT_SHARE);
  }

  get x(): number {
    return this.m.x + this._knockX;
  }

  get y(): number {
    return this.m.y + this._knockY;
  }

  /** Whether water can hit it now: alive, live, and not a faded ghost. */
  get solid(): boolean {
    return (
      this.alive &&
      this.state === 'live' &&
      (this.def.behaviour !== 'ghost' || ghostAlpha('ghost', this.m) >= GHOST_SOLID)
    );
  }

  /** Counts a hit toward the transform (dormant, activated, showpiece) and swaps the picture if it changed. */
  noteHit(): void {
    this.hits++;
    const key = this.tf?.hit(this.hits, (k) => this.scene.textures.exists(k));
    if (key) this._swap(key);
  }

  private _swap(key: string): void {
    if (key === this._key || !this.scene.textures.exists(key)) return;
    this._key = key;
    this.image.setTexture(key);
    this.baseScale = fitScale(this.scene, key, this.size);
  }

  /** A press of water: squash, flash, push back along (dx, dy), and a quick wobble. */
  hitReact(dx: number, dy: number, big: boolean): void {
    this._squash = big ? 1.4 : 1;
    this._flash = FLASH_MS;
    this._wobble = WOBBLE_MS;
    const len = Math.hypot(dx, dy) || 1;
    this._knockX += (dx / len) * KNOCK_PX * (big ? 1.5 : 1);
    this._knockY += (dy / len) * KNOCK_PX * (big ? 1.5 : 1);
  }

  /** Starts the pop `reaction`, sent off along (dx, dy). */
  pop(reaction: Reaction, dx: number, dy: number): void {
    this._reaction = reaction;
    this._stateMs = 0;
    const len = Math.hypot(dx, dy) || 1;
    if (reaction === 'fling' || reaction === 'spinfly' || reaction === 'flip') {
      this._flight = startFlight(reaction, dx / len, dy / len);
      this.state = 'flung';
      this.m.x = this.x;
      this.m.y = this.y;
      this._knockX = 0;
      this._knockY = 0;
    } else {
      this.state = 'dying';
    }
    this._flash = FLASH_MS;
    if (this.bag) this.bag.setVisible(false);
  }

  /** Steps motion and looks. `dt` is seconds of world time. Returns true when it should be removed. */
  update(dt: number, bounds: Bounds): boolean {
    if (this.state === 'live') {
      if (!this.isBoss)
        stepMotion(
          this.def.behaviour,
          this.m,
          dt,
          bounds,
          this.def.speed * this.speedScale,
          this.size,
        );
      this._knockX *= Math.max(0, 1 - 9 * dt);
      this._knockY *= Math.max(0, 1 - 9 * dt);
      this._squash = Math.max(0, this._squash - SQUASH_DECAY_PER_S * dt);
      this._wobble = Math.max(0, this._wobble - dt * 1000);
      this._rot =
        this._wobble > 0 ? Math.sin(this._wobble * 0.05) * 0.25 * (this._wobble / WOBBLE_MS) : 0;
      this.charge = Math.max(0, this.charge - dt * 0.12);
    } else if (this.state === 'flung') {
      return this._fly(dt, bounds);
    } else {
      this._stateMs += dt * 1000;
      if (dyingShare(this._stateMs) >= 1) return true;
    }
    this._flash = Math.max(0, this._flash - dt * 1000);
    this.tf?.update(dt, this.x, this.y, this.size);
    this.place();
    return false;
  }

  private _fly(dt: number, bounds: Bounds): boolean {
    const f = this._flight;
    if (!f) return true;
    if (stepFlight(f, this.m, this.size, bounds, dt)) this._squash = 1;
    this._rot += f.spin * dt;
    this._trailClock += dt;
    if (this._trailClock >= TRAIL_EVERY_S) {
      this._trailClock = 0;
      this.onTrail?.(this.m.x, this.m.y);
    }
    this._squash = Math.max(0, this._squash - SQUASH_DECAY_PER_S * dt);
    this._flash = Math.max(0, this._flash - dt * 1000);
    this.place();
    this.image.setAlpha(Math.max(0.2, 1 - Math.max(0, f.t - f.max + 0.25) * 4));
    return f.t >= f.max;
  }

  /** The flight's velocity (the effects layer pushes others along it). */
  get flightVelocity(): { vx: number; vy: number } | null {
    return this._flight;
  }

  /** Paints position, scale, spin, tint and fade. */
  place(): void {
    const sq = this._squash * SQUASH_AMOUNT;
    const mul = this.tf ? this.tf.scaleMul() : 1;
    let sx = this.baseScale * mul * (1 + sq);
    let sy = this.baseScale * mul * (1 - sq);
    let alpha = this.state === 'live' ? ghostAlpha(this.def.behaviour, this.m) : this.image.alpha;
    let rot = this._rot;
    if (this.tf && this.state === 'live') {
      const r = this.tf.recipe;
      rot += Math.sin(this.m.age * r.swaySpeed + this.m.phase) * r.sway;
    }
    let yDrop = 0;
    if (this.state === 'dying') {
      const d = dyingLook(this._reaction, dyingShare(this._stateMs), this.baseScale);
      sx = d.sx;
      sy = d.sy;
      rot += d.rot;
      yDrop = d.yDrop;
      alpha = d.alpha;
    }
    this.image
      .setPosition(this.x, this.y + yDrop)
      .setScale(sx, sy)
      .setRotation(rot)
      .setAlpha(alpha);
    const right = this.m.vx >= -20;
    this.image.setFlipX(this.def.kind === 'singer' ? false : right === this._facesLeft);
    const tint = tintFor(
      this._flash > 0,
      this.silenceMs > 0,
      this.tell,
      this.tf?.state === 'dormant' ? this.tf.recipe.tint : null,
    );
    if (tint === 'fill') this.image.setTintFill(0xffffff);
    else if (tint === null) this.image.clearTint();
    else this.image.setTint(tint);
    this.onPlace?.(this.image);
    if (this.bag && this.loot > 0 && this.state === 'live') {
      this.bag.setVisible(true).setPosition(this.x + this.size * 0.3, this.y - this.size * 0.4);
    }
  }

  destroy(): void {
    this.alive = false;
    this.image.destroy();
    this.bag?.destroy();
    this.tf?.destroy();
  }
}
