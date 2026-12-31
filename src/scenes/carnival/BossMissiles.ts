/**
 * The boss's missile pool. Each boss throws its own painted thing in its own way (ammo/): a missile
 * flies a planned curve to the play line and then, if it is aimed at Granny, charges at her hands;
 * the harmless ones fall wide, smaller and paler. Water can knock any of them down. What a landed
 * one does to Granny is not decided or shown here: this only says where and when it landed.
 */

import type Phaser from 'phaser';

import { setWinding } from '../../r3d/bossrig/bossSeam';
import { BAKED_SCALE } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { carriesOwn } from '../../r3d/rigged/boss/bossSeam';
import { MISSILE_CAP } from './boss.data';
import { BOMB_ART } from './bossBombArt';
import { ART } from './carnivalArt';
import { AmmoBits } from './ammo/AmmoBits';
import { ammoTexture, bakeAmmoArt } from './ammo/ammoArt';
import { bounceSquash } from './ammo/ammoMotion';
import { flightAt, freeSlot, hitRadius, lookFor, sizeAt, turnAt } from './ammo/ammoRules';
import { playRecipe, playThrow } from './ammo/ammoSound';
import { POP_SOUND, THROW_SOUND, WARN_SOUND } from './ammo/ammoSounds.data';
import { heldPose } from './ammo/ammoTell';
import {
  dangerGlow,
  MISSILE_DEPTH,
  missileSlot,
  type Missile,
  type MissileDress,
} from './ammo/missileSlot';
import { landingWarnings, type Warnings } from './ammo/LandingMarks';
import { loadPose, warnBegan } from './ammo/warnRules';
import type { AmmoDef, FlightSpec } from './ammo/ammo.types';
import type { AmmoId } from './ammo/bossAmmo.data';

export type { Missile };

const DEPTH = MISSILE_DEPTH;
/** A missile charging at Granny's hands is drawn over the blaster. */
const DEPTH_DIVE = 44;
const HALO_PULSE_HZ = 5;
/** The lit fuse's spark on the baked bomb, as shares of its size from its middle. */
const FUSE = { dx: 0.18, dy: -0.4 } as const;
/** The held missile sits over the boss's shoulder, as shares of the boss's size from its middle. */
const SHOULDER = { x: -0.34, y: -0.3 } as const;

export class BossMissiles {
  readonly list: Missile[];
  readonly bits: AmmoBits;
  private readonly _warn: Warnings;
  /** The picture they are drawn with. */
  readonly texture: string;
  private readonly _unit: number;
  private readonly _held: Phaser.GameObjects.Image;
  private readonly _fuse: Phaser.GameObjects.Image | null;

  /** `hearts`: Granny has hearts to lose, so only aimed missiles are threats (else every one costs coins). */
  constructor(
    scene: Phaser.Scene,
    readonly def: AmmoDef,
    private readonly _hearts: boolean,
    private readonly _land: (x: number, aimed: boolean) => void,
  ) {
    bakeAmmoArt(scene);
    this.texture = ammoTexture(scene, def);
    const frame = scene.textures.getFrame(this.texture);
    this._unit = 1 / Math.max(1, Math.max(frame.width, frame.height));
    this.bits = new AmmoBits(scene);
    this.list = Array.from({ length: MISSILE_CAP }, (_, i) =>
      missileSlot(scene, this.texture, i, _hearts, def.sizePx),
    );
    this._held = scene.add
      .image(0, 0, this.texture)
      .setDepth(DEPTH + 2)
      .setVisible(false);
    // Only the baked bomb has a fuse to light.
    this._fuse =
      this.texture === BOMB_ART.bomb
        ? scene.add
            .image(0, 0, ART.spark)
            .setDepth(DEPTH + 3)
            .setTint(COLOUR.sunnyGold)
            .setVisible(false)
        : null;
    this._warn = landingWarnings(scene, _hearts);
  }

  /** Arrows over landing spots in the last frame (the debug read-out). */
  arrows = 0;
  /**
   * Puts one missile in flight (none if the pool is full) and sounds its throw; `inZone` is whether
   * it comes down in the launcher zone. True when it is a threat that gets a landing warning.
   */
  launch(flight: FlightSpec, inZone = true): boolean {
    return this._start(flight, inZone)?.warn ?? false;
  }

  /** Puts the duel's gold thing in flight, or null (the pool is full): it flies straight, warned of, in `dress`. */
  launchDressed(flight: FlightSpec, dress: MissileDress): Missile | null {
    const m = this._start(flight, true);
    if (!m) return null;
    m.dress = dress;
    m.halo.setTint(dress.glow);
    return m;
  }

  private _start(flight: FlightSpec, inZone: boolean): Missile | null {
    const m = freeSlot(this.list, flight.aimed || !this._hearts);
    if (!m) return null;
    m.on = true;
    m.flight = flight;
    m.t = 0;
    m.aimed = flight.aimed;
    m.threat = flight.aimed || !this._hearts;
    m.warn = m.threat && inZone;
    m.hitR = hitRadius(flight) * (m.threat ? 1 : 0.85);
    m.flip = this.def.facing !== null && flight.to.x < flight.from.x;
    m.x = flight.from.x;
    m.y = flight.from.y;
    m.rot = 0;
    m.img.setVisible(true).setFlipX(m.flip).setDepth(DEPTH);
    const recipe = THROW_SOUND[this.def.id as AmmoId] ?? THROW_SOUND.bomb;
    playThrow(recipe, m.threat ? 1 : 0.5);
    return m;
  }

  /** Takes one out of play. */
  remove(m: Missile): void {
    m.on = false;
    m.img.setVisible(false);
    m.halo.setVisible(false);
    const { dress } = m;
    if (!dress) return;
    m.dress = null;
    m.halo.setTint(dangerGlow(this._hearts));
    dress.gone();
  }

  /** Water knocked one down: its own pop (the missile swells and bursts into bits of itself), then it is gone. */
  pop(m: Missile): void {
    this.bits.ghost(this.texture, m.x, m.y, m.sizePx, m.rot);
    this.bits.shards(this.texture, m.x, m.y, m.sizePx, 4);
    this.bits.burst(this.def.burst, m.x, m.y, 12, 1.35);
    playRecipe(POP_SOUND[this.def.pop], m.threat ? 1 : 0.7);
    this.remove(m);
  }

  /** Takes every live missile out, calling `each` for any that was in flight. */
  clear(each: (m: Missile) => void): void {
    for (const m of this.list) {
      if (!m.on) continue;
      each(m);
      this.remove(m);
    }
  }

  /** Flies them for `dt` seconds; `age` is the fight's clock, s. */
  step(dt: number, age: number): void {
    const trail = this.bits.trailDue(dt * 1000);
    for (const m of this.list) {
      if (!m.on) continue;
      const was = m.t;
      m.t += dt;
      // The warning's tick as it starts: once per missile that will really hit.
      if (m.warn && warnBegan(m.flight, was, m.t)) playRecipe(WARN_SOUND.tick, 1);
      const motion = m.dress ? 'straight' : this.def.motion;
      const p = flightAt(m.flight, motion, m.t);
      const dx = p.x - m.x;
      const dy = p.y - m.y;
      m.x = p.x;
      m.y = p.y;
      // The time left to the play line, as a speed the jeopardy's "Phew!" check can read.
      m.vy = p.toLineS > 0 ? Math.max(1, m.flight.entry.y - p.y) / p.toLineS : 1;
      m.vx = dt > 0 ? dx / dt : 0;
      const look = lookFor(m.threat);
      m.sizePx = this.def.sizePx * sizeAt(this.def, m.threat, p) * (m.dress?.sizeScale ?? 1);
      const sc = m.sizePx * this._unit;
      const sq = bounceSquash(motion, p.u, m.flight.seed);
      if (dx !== 0 || dy !== 0) m.rot = turnAt(this.def, m.t, dx, dy, m.flip);
      m.img
        .setPosition(m.x, m.y)
        .setScale(sc * (1 + sq), sc * (1 - sq))
        .setRotation(m.rot)
        .setAlpha(look.alpha)
        .setDepth(p.dive > 0 && m.aimed ? DEPTH_DIVE : DEPTH);
      const beat = 0.5 + 0.5 * Math.sin(age * HALO_PULSE_HZ * Math.PI * 2 + m.id);
      m.halo
        .setVisible(look.halo)
        .setPosition(m.x, m.y)
        .setScale(BAKED_SCALE * ((m.sizePx * 1.5) / 128) * (0.9 + 0.2 * beat))
        .setAlpha(0.35 + 0.3 * beat);
      if (trail && (this.bits.beat + m.id) % look.trailEvery === 0)
        this.bits.trail(this.def.trail, m.x, m.y, look.scale);
      // The charge at Granny leaves a streak of its own trail behind it.
      if (p.dive > 0 && m.aimed) this.bits.trail(this.def.trail, m.x, m.y - m.sizePx * 0.3, 1.2);
      m.dress?.follow(m, m.img);
      if (p.done) this._landed(m);
    }
    this._fuseFrame(age);
    this.bits.update(dt);
    this.arrows = this._warn.update(this.list, age);
  }

  /** It reached the end of its flight: its own mark and bits where it came down, and the game is told. */
  private _landed(m: Missile): void {
    const { dress } = m;
    this.remove(m);
    // The ring closed on this moment: a distinct thud with the landing.
    if (m.warn) playRecipe(WARN_SOUND.impact, 1);
    this.bits.burst(this.def.burst, m.x, m.y, m.threat ? 10 : 5, m.threat ? 1.1 : 0.7);
    if (!m.aimed) this.bits.mark(m.x, m.y + 8, this.def.glow, m.threat ? 1.2 : 0.9);
    this._land(m.x, m.aimed);
    dress?.landed();
  }

  private _fuseFrame(age: number): void {
    const fuse = this._fuse;
    if (!fuse) return;
    const m = this.list.find((q) => q.on && q.threat) ?? this.list.find((q) => q.on);
    fuse.setVisible(!!m);
    if (!m) return;
    const flick = 0.7 + 0.6 * Math.abs(Math.sin(age * 31));
    fuse
      .setPosition(m.x + FUSE.dx * m.sizePx, m.y + FUSE.dy * m.sizePx)
      .setScale(BAKED_SCALE * (m.sizePx / 80) * flick)
      .setRotation(age * 5);
  }

  /**
   * The wind-up: while `on`, the boss holds up what it is about to throw, over its shoulder, handled
   * its own way; `w` is how far through the tell it is, `ms` the fight's clock, `leftMs` the wind-up
   * left. Over its last 0.4 s he loads it: pulled back and up, swelling, flashing (`loadPose`).
   */
  tell(
    on: boolean,
    w: number,
    boss: { x: number; y: number; size: number },
    ms: number,
    leftMs = Infinity,
  ): void {
    setWinding(boss, on);
    if (!on || carriesOwn(boss, leftMs)) {
      this._held.setVisible(false);
      return;
    }
    const h = heldPose(this.def.tell, w, ms);
    const k = loadPose(leftMs);
    this._held
      .setVisible(true)
      .setPosition(
        boss.x + boss.size * SHOULDER.x + h.dx - k.backPx,
        boss.y + boss.size * SHOULDER.y + h.dy - k.upPx,
      )
      .setScale(this.def.sizePx * this._unit * h.scale * k.grow)
      .setRotation(h.rot - k.tilt)
      .setAlpha(h.alpha);
    if (k.flash) this._held.setTintFill(0xfff4d6);
    else this._held.clearTint();
  }

  destroy(): void {
    for (const m of this.list) {
      m.img.destroy();
      m.halo.destroy();
    }
    this._held.destroy();
    this._fuse?.destroy();
    this.bits.destroy();
    this._warn.destroy();
  }
}
