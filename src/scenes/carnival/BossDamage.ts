/** How a boss shows it is being hurt, and where to hit it: a glowing weak point, a swing every body hit kicks, wet sag by health stage, drips and a flung peg per stage. Pure looks over a CarnivalTarget (it never decides damage). */

import { weakRingDepth } from './readable/readableRules';
import Phaser from 'phaser';
import { laughLeft } from '../../r3d/bossrig/bossSeam';
import { BAKED_SCALE } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { onHead, struck, taunts } from '../../r3d/rigged/boss/bossSeam';
import { ART } from './carnivalArt';
import { targetKey } from './carnivalLoad';
import { pegOff } from './bosses/pegOff';
import { poseFor } from './bosses/bossPoseRules';
import { bandedDamage, floorDue } from './bosses/rubberBand';
import { heldDamage } from './launchers/held/heldNow';
import { lentBossDamage } from './lend/lendRuntime';
import { worldNumber } from './jeopardy/jeopardyRules';
import type { CarnivalFx } from './CarnivalFx';
import type { CarnivalTarget } from './CarnivalTarget';
import { playBottom } from './playArea';
import { BossGuardLook } from './skill/BossGuardLook';
import type { BombLook } from './skill/ShieldRicochet';
import type { Plate } from './skill/shieldRules';
import { shieldKnocked } from './charge/shieldKnock';
import { blowNow, guardDownOr, openOr, posedStage, thinRing } from './duel/window/openNow';
import { SHUT_BLOW } from './duel/window/window.data';
import { BossPace } from './bosspace/BossPace';
import { weakPoint } from './bossRules';
import { bossClearOn } from './bossread2/bossClearOn';
import type { BossDefRow } from './boss.data';

export const BOSS_LOOK = {
  /** Health stages (0 fresh to `stages` nearly beaten), the sag per stage and the wet tint. */
  stages: 4,
  sagPerStage: 0.045,
  wetTint: 0x9fc7e8,
  /** The idle sway of a boss on its line, rad and rad/s, so it never just hangs. */
  idleSway: 0.07,
  idleHz: 2.1,
  /** Swing spring: stiffness, damping, and the kick of one hit, rad/s. */
  swingK: 70,
  swingDamp: 5,
  swingKick: 4.2,
  dripEveryS: 0.5,
  pegLifeMs: 900,
  /** How long the staggered picture shows after a hit, ms, and the stage from which it stays. */
  hurtMs: 280,
  hurtFromStage: 3,
} as const;

/** The weak point's marker: a thin ring, a faint glow and a small sparkle, so the villain's face stays visible. */
const WEAK_LOOK = { glowScale: 0.75, glowAlpha: 0.28, sparkShare: 0.3 } as const;

const D = { glow: 11, weak: weakRingDepth(12), peg: 13 } as const;
const GOLD = 0xffd34d;
const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

export class BossDamage {
  private readonly _glow: Phaser.GameObjects.Image;
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _spark: Phaser.GameObjects.Image;
  private _swing = 0;
  private _swingV = 0;
  private _age = 0;
  private _share = 1;
  private _drip = 0;
  private _stage = 0;
  private _hurtMs = 0;
  private _laughMs = 0;
  private _menaceMs = 0;
  private _defeated = false;
  /** The weak point's marker is put away for a moment (the villain is gloating, not fighting). */
  quiet = false;
  /** His guard's lid, and the ping, thud or tink of each hit (`skill/`). */
  private readonly _guard: BossGuardLook;
  private _weak = { x: 0, y: 0, r: 1 };
  /** The world's number (the rubber band's row) and the fight time of the last hit that took the floor. */
  private readonly _world: number;
  private _lastFloor = -Infinity;
  /** The first bosses' pace (`bosspace/`): a hit counts more, a bigger weak point, the hit window. */
  readonly pace: BossPace;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _fx: CarnivalFx,
    private readonly _t: CarnivalTarget,
    /** His weak point is uncovered (his guard is down after an attack). */
    private readonly _open: () => boolean = () => true,
    placeId = 'garden',
  ) {
    this._world = worldNumber(placeId);
    this.pace = new BossPace(this._world, _fx, _t, placeId);
    this._guard = new BossGuardLook(_scene, _fx);
    this._glow = _scene.add
      .image(0, 0, ART.glow)
      .setDepth(D.glow)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(GOLD)
      .setVisible(false);
    this._ring = _scene.add
      .image(0, 0, ART.ring)
      .setDepth(D.weak)
      .setTint(COLOUR.sunnyGold)
      .setVisible(false);
    this._spark = _scene.add
      .image(0, 0, ART.spark)
      .setDepth(D.weak)
      .setTint(0xfff1b0)
      .setVisible(false);
    _t.onPlace = (img) => this._look(img);
  }

  /**
   * What hit `r` does to him `ageMs` into the fight against `maxHp`: the rubber band
   * (`bosses/rubberBand.ts`). A lob his guard tinked takes no floor.
   */
  banded(r: { damage: number; tink: boolean }, ageMs: number, maxHp: number): number {
    const floorOk = !r.tink && floorDue(ageMs, this._lastFloor);
    if (floorOk && r.damage > 0) this._lastFloor = ageMs;
    const d = bandedDamage(heldDamage(r.damage, this._world), ageMs, maxHp, this._world, floorOk);
    return this.pace.hit(lentBossDamage(d, ageMs, maxHp, r.tink), ageMs);
  }

  /** The body took a hit at (px, py) travelling (dx, dy); `weak` for the weak point. */
  onHit(px: number, py: number, dx: number, weak: boolean): void {
    this._swingV += (dx >= 0 ? 1 : -1) * BOSS_LOOK.swingKick * (weak ? 1.6 : 1);
    this._hurtMs = BOSS_LOOK.hurtMs;
    struck(this._t);
    const blow = blowNow();
    if (blow === 'small') this._fx.splash(px, py, SHUT_BLOW.drops, SHUT_BLOW.power);
    else {
      this._fx.splash(px, py, weak ? 14 : 9, weak ? 1.5 : 1.1, weak ? GOLD : COLOUR.waterBlue);
      this._fx.ring(px, py, weak ? 1.6 : 0.9, weak ? GOLD : COLOUR.cloud);
    }
    this._guard.hit(px, py, blow !== null || this._isOpen(), () => this._weak);
  }

  /** Per frame (world seconds): the weak point's glow, the swing, drips and pegs. `share` is health 0..1. */
  update(dt: number, share: number, on: boolean, weak: { x: number; y: number; r: number }): void {
    this._age += dt;
    this.pace.step(this._age * 1000, on);
    this._share = clamp01(share);
    this._hurtMs = Math.max(0, this._hurtMs - dt * 1000);
    this._laughMs = laughLeft(this._t, this._laughMs, dt * 1000);
    this._menaceMs = Math.max(0, this._menaceMs - dt * 1000);
    this._swingV += (-BOSS_LOOK.swingK * this._swing - BOSS_LOOK.swingDamp * this._swingV) * dt;
    this._swing += this._swingV * dt;
    const stage = Math.min(BOSS_LOOK.stages, Math.floor((1 - this._share) * BOSS_LOOK.stages));
    if (stage > this._stage)
      pegOff(this._scene, this._fx, this._t, this._stage, {
        depth: D.peg,
        lifeMs: BOSS_LOOK.pegLifeMs,
      });
    this._stage = stage;
    if (stage > 0) {
      this._drip -= dt;
      if (this._drip <= 0) {
        this._drip = BOSS_LOOK.dripEveryS / stage;
        const t = this._t;
        this._fx.splash(
          t.x + (Math.random() - 0.5) * t.size * 0.5,
          t.y + t.size * 0.3,
          1,
          0.3,
          COLOUR.waterBlue,
        );
      }
    }
    this._weak = weak;
    const open = this._isOpen();
    const shown = on && !this.quiet && !this.pace.stand.covered;
    // In a duel its gold means "now": it is there only while he is open.
    this._weakPoint(shown && openOr(true), weak, open);
    const f = this._t.image.frame;
    const body = { x: this._t.x, y: this._t.y, size: this._t.size, key: this._t.image.texture.key };
    const aspect = f.height / Math.max(1, f.width, f.height);
    this._guard.update(
      dt,
      on && !this.quiet,
      guardDownOr(open),
      weak,
      { ...body, aspect },
      playBottom(),
    );
  }

  /** His moves' speed (the pace's hit window holds him nearly still). */
  get moveScale(): number {
    return this.pace.moveScale;
  }

  /** His weak point now, as the pace draws and counts it. */
  weakOf(row: BossDefRow, t: CarnivalTarget): { x: number; y: number; r: number } {
    return this.pace.weak(onHead(t, weakPoint(row, t.x, t.y, t.size)));
  }

  /** His guard is down: after his attack, or knocked aside by a charged blast (`charge/`). */
  private _isOpen(): boolean {
    return openOr(this._open() || shieldKnocked());
  }

  /** His guard plate where it stands in the line of fire, null while his guard is down. */
  guardPlate(): Plate | null {
    return this._guard.plate();
  }

  /** A quick lob bounced off his closed shield at (x, y): the clang, the jolt and the ricochet (no hurt). */
  deflect(
    x: number,
    y: number,
    out: { dx: number; dy: number; flyS: number },
    look: BombLook,
  ): void {
    this._guard.deflect(x, y, out, look, () => this._weak);
  }

  private _weakPoint(on: boolean, w: { x: number; y: number; r: number }, open = true): void {
    // Open after his attack, the weak point glows bigger and faster; under the lid it is dim.
    const pulse = (open ? 1.6 : 0.3) * (0.5 + 0.5 * Math.sin(this._age * (open ? 10 : 5)));
    this._glow
      .setVisible(on)
      .setPosition(w.x, w.y)
      .setScale(BAKED_SCALE * (w.r / 28) * (WEAK_LOOK.glowScale + 0.1 * pulse))
      .setAlpha(WEAK_LOOK.glowAlpha + 0.1 * pulse);
    this._ring
      .setVisible(thinRing(on))
      .setPosition(w.x, w.y)
      .setScale((w.r / 60) * (1 + 0.12 * pulse));
    this._spark
      .setVisible(on && !bossClearOn())
      .setPosition(w.x, w.y)
      .setRotation(this._age * 2.4)
      .setScale((w.r / 14) * WEAK_LOOK.sparkShare * (0.9 + 0.3 * pulse));
  }

  /** The villain taunts: its laughing pose (if it has one) shows for `ms`. */
  laugh(ms: number): void {
    this._laughMs = taunts(this._t, ms);
  }

  /** The villain threatens (as he lands, and as he leaves with the cage still locked): the pose his warning at the start of the world used, for `ms`. */
  menace(ms: number): void {
    this._menaceMs = taunts(this._t, ms);
  }

  /** The villain is beaten: its defeated pose shows from now on. */
  setDefeated(): void {
    this._defeated = true;
  }

  /** A painted villain's pose by state (see `poseFor`); the texture key to show, or null for a boss without poses. */
  private _poseKey(): string | null {
    const poses = this._t.def.poses;
    if (!poses) return null;
    if (!this._defeated && this._menaceMs > 0) {
      const threat = [poses.laugh, poses.windup].find((k) => k && this._scene.textures.exists(k));
      if (threat) return threat;
    }
    const pose = poseFor({
      defeated: this._defeated,
      tell: this._t.tell,
      hurtMs: this._hurtMs,
      stage: posedStage(this._stage, BOSS_LOOK.hurtFromStage),
      hurtFromStage: BOSS_LOOK.hurtFromStage,
      laughing: this._laughMs > 0,
    });
    const key =
      pose === 'defeated'
        ? (poses.defeated ?? poses.hurt)
        : pose === 'laugh'
          ? (poses.laugh ?? poses.idle)
          : poses[pose];
    return this._scene.textures.exists(key) ? key : null;
  }

  private _look(img: Phaser.GameObjects.Image): void {
    const idle = Math.sin(this._age * BOSS_LOOK.idleHz) * BOSS_LOOK.idleSway;
    const posed = this._poseKey();
    if (posed && img.texture.key !== posed) img.setTexture(posed);
    const hurt = posed ? undefined : this._t.def.hurt;
    if (hurt && this._scene.textures.exists(hurt)) {
      const hurtFrom = BOSS_LOOK.hurtFromStage;
      const key =
        this._hurtMs > 0 || posedStage(this._stage, hurtFrom) >= hurtFrom
          ? hurt
          : targetKey(this._t.def.art);
      if (img.texture.key !== key) img.setTexture(key);
    }
    img.rotation += this._swing + idle;
    img.scaleY *= 1 - BOSS_LOOK.sagPerStage * this._stage;
    img.y += this._stage * 5;
    if (this._stage > 0 && !img.isTinted) img.setTint(BOSS_LOOK.wetTint);
  }

  destroy(): void {
    this._t.onPlace = null;
    this._guard.destroy();
    this.pace.destroy();
    for (const o of [this._glow, this._ring, this._spark]) o.destroy();
  }
}
