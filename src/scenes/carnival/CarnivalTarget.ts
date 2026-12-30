/** One thing on the carnival wall: a painted visitor or instrument with a behaviour, health and juice. */

import { targetSize } from './spectacle/targetSize';
import Phaser from 'phaser';

import { makeTransform } from './transformFor';
import { fitScale, swapPicture } from './targetPicture';
import { isHeld, knockShown, poseAt, type Strike } from './hitfeel/strikeRules';
import { startFlight, stepFlight, type FlightState } from './targetFlight';
import { dyingLook, tintFor } from './targetLook';
import { targetKey } from './carnivalLoad';
import { TargetTransform } from './TargetTransform';
import { isCovered, isStill, pullX, pullY, setHide } from './launchers/payloads/creatureHold';
import { dyingShare } from './tempo/tempoState';
import { VISITOR_ART_FACES_LEFT } from '../../entities/visitor/visitorArt.data';
import { BAKED_SCALE } from '../../utils/bake';
import { ART } from './carnivalArt';
import { HIT_SHARE, MIN_HIT_RADIUS, SQUASH_AMOUNT, SQUASH_DECAY_PER_S } from './carnival.data';
import {
  GHOST_SOLID,
  ghostAlpha,
  spawnMotion,
  stepMotion,
  type Bounds,
  type Motion,
  type Rng,
} from './behaviours';
import { FLIGHT, TRAIL_EVERY_S, type Reaction } from './reactions.data';
import { recoilFor, wobbleRot } from './impact/impactRules';
import { capHp } from './impact/soakRules';
import { hitCapCut } from './hitcap/hitCapRules';
import { rapidRadius } from './rapidfire/graceState';
import type { TargetDef } from './targets.data';
import { groundDy } from './grounded/groundedState';

export type TargetState = 'live' | 'flung' | 'dying';

const DEPTH = 10;
const WOBBLE_MS = 250;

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
  size: number;
  baseScale: number;
  /** The code transform layer (singers and tough characters); null for one-hit ones. */
  readonly tf: TargetTransform | null;
  hits = 0;
  /** The picture it wears (`targetPicture.ts` changes it). */
  picture: string;
  /** The blow it is wearing (`hitfeel/`): held, white, springing back. */
  struck: Strike | null = null;
  /** The exit that draws it while it is flung (`hitfeel/exits/`). */
  exit: { readonly tumble: boolean } | null = null;
  squash = 0; // 1 = biggest squash (a hit sets it, a lock-on nudges it)
  private _wobAmp = 0.25;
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
    this.size = targetSize(def);
    const key = targetKey(def.art);
    const have = scene.textures.exists(key);
    this.image = scene.add.image(0, 0, have ? key : ART.blades).setDepth(DEPTH);
    this.baseScale = have ? fitScale(scene, key, this.size) : this.size / 190;
    this.image.setScale(this.baseScale);
    this.picture = key;
    this._facesLeft = def.art.type === 'visitor' && VISITOR_ART_FACES_LEFT.includes(def.art.id);
    this.bag =
      def.kind === 'thief'
        ? scene.add
            .image(0, 0, ART.bag)
            .setDepth(DEPTH + 1)
            .setScale(BAKED_SCALE)
            .setVisible(false)
        : null;
    this.maxHp = hpOverride ?? capHp(def.hp, hpScale, def.shield, def.kind, hitCapCut());
    this.hp = this.maxHp;
    this.tf = hpOverride === undefined ? makeTransform(scene, def, key, this.maxHp) : null;
    if (this.tf)
      swapPicture(
        this,
        this.tf.initialKey((k) => scene.textures.exists(k)),
      );
    this.shield = def.shield;
    this.m = spawnMotion(def.behaviour, this.size, def.speed * speedScale, bounds, rng);
    this.place();
  }

  /** The hit circle's radius, px: a share of the size, never tiny. */
  get hitRadius(): number {
    return rapidRadius(this, Math.max(MIN_HIT_RADIUS, this.size * HIT_SHARE));
  }

  get x(): number {
    return this.m.x + this._knockX * knockShown(this.struck, performance.now()) + pullX(this);
  }

  get y(): number {
    return (
      this.m.y +
      this._knockY * knockShown(this.struck, performance.now()) +
      pullY(this) +
      groundDy(this)
    );
  }

  /** It stands still under a blow. */
  get held(): boolean {
    return this.struck !== null && isHeld(this.struck, performance.now());
  }

  /** Whether water can hit it now: alive, live, and not a faded ghost. */
  get solid(): boolean {
    const seen = isCovered(this) ? 0 : ghostAlpha(this.def.behaviour, this.m);
    return this.alive && this.state === 'live' && seen >= GHOST_SOLID;
  }

  /** A press of water: squash and stretch, a knock along (dx, dy) and a wobble, all scaled by `force`. */
  hitReact(dx: number, dy: number, big: boolean, force = 1): void {
    const r = recoilFor(force, big, this.size);
    this.squash = r.squash;
    this._wobble = WOBBLE_MS;
    this._wobAmp = r.spin;
    const len = Math.hypot(dx, dy) || 1;
    this._knockX += (dx / len) * r.knock;
    this._knockY += (dy / len) * r.knock;
  }

  /** Starts the pop `reaction`, sent off along (dx, dy). */
  pop(reaction: Reaction, dx: number, dy: number): void {
    this._reaction = reaction;
    this._stateMs = 0;
    const len = Math.hypot(dx, dy) || 1;
    if (reaction in FLIGHT) {
      this._flight = startFlight(reaction, dx / len, dy / len);
      this.state = 'flung';
      if (this.def.flung) swapPicture(this, this.def.flung);
      this.m.x = this.x;
      this.m.y = this.y;
      this._knockX = this._knockY = 0;
      setHide(this, null);
    } else {
      this.state = 'dying';
    }
    if (this.bag) this.bag.setVisible(false);
  }

  /** Steps motion and looks. `dt` is seconds of world time. Returns true when it should be removed. */
  update(dt: number, bounds: Bounds): boolean {
    if (this.held && !this.isBoss) {
      this.place();
      return false;
    }
    if (this.state === 'live') {
      if (!this.isBoss && !isStill(this))
        stepMotion(
          this.def.behaviour,
          this.m,
          dt,
          bounds,
          this.def.speed * this.speedScale,
          this.size,
        );
      this._knockX *= Math.max(0, 1 - 7 * dt);
      this._knockY *= Math.max(0, 1 - 7 * dt);
      this.squash = Math.max(0, this.squash - SQUASH_DECAY_PER_S * dt);
      this._wobble = Math.max(0, this._wobble - dt * 1000);
      this._rot = wobbleRot(this._wobble, this._wobAmp, WOBBLE_MS);
      this.charge = Math.max(0, this.charge - dt * 0.12);
    } else if (this.state === 'flung') {
      return this._fly(dt, bounds);
    } else {
      this._stateMs += dt * 1000;
      if (dyingShare(this._stateMs) >= 1) return true;
    }
    this.tf?.update(dt, this.x, this.y, this.size);
    this.place();
    return false;
  }

  private _fly(dt: number, bounds: Bounds): boolean {
    const f = this._flight;
    if (!f) return true;
    if (stepFlight(f, this.m, this.size, bounds, dt) && !this.exit) this.squash = 1;
    this._rot += f.spin * dt;
    this._trailClock += dt;
    if (this._trailClock >= TRAIL_EVERY_S) {
      this._trailClock = 0;
      this.onTrail?.(this.m.x, this.m.y);
    }
    this.squash = Math.max(0, this.squash - SQUASH_DECAY_PER_S * dt);
    this.place();
    if (!this.exit) this.image.setAlpha(Math.max(0.2, 1 - Math.max(0, f.t - f.max + 0.25) * 4));
    return f.t >= f.max;
  }

  /** The flight's velocity (the effects layer pushes others along it). */
  get flightVelocity(): FlightState | null {
    return this._flight;
  }

  /** Paints position, scale, spin, tint and fade. */
  place(): void {
    const blow = this.struck && poseAt(this.struck, performance.now());
    if (!blow) this.struck = null;
    const sq = blow ? 0 : this.squash * SQUASH_AMOUNT;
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
      .setScale(sx * (blow?.sx ?? 1), sy * (blow?.sy ?? 1))
      .setRotation(rot)
      .setAlpha(alpha);
    const still = this.def.kind === 'singer' || !!this.def.poses;
    this.image.setFlipX(!still && this.m.vx >= -20 === this._facesLeft);
    const tint = tintFor(
      this.silenceMs > 0,
      this.tell && !still,
      this.tf?.state === 'dormant' ? this.tf.recipe.tint : null,
    );
    if (tint === null) this.image.clearTint();
    else this.image.setTint(tint);
    this.onPlace?.(this.image);
    if (blow?.white) this.image.setTintFill(0xffffff);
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
