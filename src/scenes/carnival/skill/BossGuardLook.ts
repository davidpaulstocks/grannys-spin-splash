/**
 * The boss's guard, shown in pictures: a wide plate held low in front of his belly, between him and the
 * launcher, never over his face or weak point (`guardPlate.ts`; owner, 2026-12-24). While his guard is
 * up it sweeps side to side, leaning toward the line to his weak point a beat behind it, and a quick lob
 * that meets it is actively thrown off: the plate flashes white, rings, tips toward the hit and jolts
 * back, sparks fly, it clangs, and the bomb ricochets off stage at the mirrored angle (`deflect`,
 * `ShieldRicochet`). When he has thrown it swings down and off like a lowered arm (the weak point open
 * and glowing, a gold ring); it swings back up when he covers up. A quick lob that gets past the plate
 * onto him while his guard is up tinks; open, it lands with a soft thud; a pulled throw knocks the
 * plate aside and rings out with a bright ping and gold. After a few quick lobs, once ever, the hand
 * shows the drag-back.
 */

import type Phaser from 'phaser';

import { playGuardTink, playLobThud, playShotPing } from '../../../audio/SFX';
import { waterSound } from '../../../audio/WaterSound';
import { saveManager } from '../../../systems/SaveManager';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import type { CarnivalFx } from '../CarnivalFx';
import { currentShot, skillOn } from './currentShot';
import { GUARD_ART, PLATE_HH, PLATE_HW, prepareGuardArt } from './guardArt';
import {
  followStep,
  guardPlate,
  lineXAt,
  plateAnchor,
  sweepAt,
  type PlateBody,
  type Weak,
} from './guardPlate';
import { guardPose } from './guardPose';
import type { Plate } from './shieldRules';
import { ShieldRicochet, type BombLook } from './ShieldRicochet';
import { PullHint } from './PullHint';
import { hintDue } from './pullHintRules';
import { HINT } from './skill.data';

const DEPTH = 13;
/** A ricochet's shove: the plate is pushed back (up, toward him) this share of its half-height. */
const JOLT_PUSH = 0.35;
/** It opens at this share a second (slow enough to be seen) and closes at that one. */
const OPEN_SPEED = 3.2;
const CLOSE_SPEED = 5;
const CLANG_MS = 240;
/** The white flash on a deflect, ms; the tip toward the hit, rad; the lean with the sweep, rad per half-width a second. */
const FLASH_MS = 90;
const TIP_RAD = 0.3;
const LEAN = 0.03;
/** The launcher's muzzle as the plate's lean sees it: this share down the band below the play line. */
const MUZZLE_SHARE = 0.55;
/** Where his body reaches below the play line the plate may follow it down this share of the band. */
const BELOW_SHARE = 0.3;

let hintShown = false;

export class BossGuardLook {
  private readonly _lid: Phaser.GameObjects.Image;
  private readonly _clang: Phaser.GameObjects.Image;
  private _shown = 0;
  private _wasOpen = true;
  private _wobble = 0;
  private _knock = 0;
  private _side = 1;
  private _clangMs = 0;
  private _lobs = 0;
  private _jolt = 0;
  private _tip = 0;
  private _flashMs = 0;
  private _age = 0;
  private _follow = 0;
  /** The plate as it stands on the line of fire this frame, null while his guard is down. */
  private _plate: Plate | null = null;
  private readonly _on = skillOn();
  private readonly _ricochet: ShieldRicochet;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _fx: CarnivalFx,
  ) {
    prepareGuardArt(_scene);
    this._lid = _scene.add.image(0, 0, GUARD_ART.plate).setDepth(DEPTH).setVisible(false);
    this._clang = _scene.add
      .image(0, 0, GUARD_ART.clang)
      .setDepth(DEPTH + 1)
      .setVisible(false);
    this._ricochet = new ShieldRicochet(_scene);
  }

  /** The plate standing in the line of fire now (null while his guard is down or it cannot fit). */
  plate(): Plate | null {
    return this._plate;
  }

  /** Per frame: `on` while he can be hurt, `open` his guard down, `w` his weak point, `body` him, `line` the play line. */
  update(dt: number, on: boolean, open: boolean, w: Weak, body: PlateBody, line: number): void {
    if (!this._on) return;
    this._age += dt;
    this._ricochet.update(dt);
    const covered = on && !open;
    if (on && open && !this._wasOpen) {
      // The plate swings away: the weak point is open.
      this._side = -this._side;
      this._fx.ring(w.x, w.y, 1.6, COLOUR.sunnyGold);
      this._fx.splash(w.x, w.y, 6, 0.8, COLOUR.sunnyGold);
    }
    this._wasOpen = !on || open;
    const speed = covered ? CLOSE_SPEED : -OPEN_SPEED;
    this._shown = Math.max(0, Math.min(1, this._shown + speed * dt));
    this._wobble = Math.max(0, this._wobble - dt * 3.5);
    this._knock = Math.max(0, this._knock - dt * 3);
    this._jolt = Math.max(0, this._jolt - dt * 6);
    this._flashMs = Math.max(0, this._flashMs - dt * 1000);
    this._clangMs = Math.max(0, this._clangMs - dt * 1000);
    this._drawClang();
    const a = plateAnchor(body, w, line, (view.bottom - line) * BELOW_SHARE);
    if (!a) {
      this._plate = null;
      this._lid.setVisible(false);
      return;
    }
    const muzzle = { x: view.centreX, y: line + (view.bottom - line) * MUZZLE_SHARE };
    const want = lineXAt(muzzle, w, a.y) - (a.x + sweepAt(this._age, a.hw));
    this._follow = followStep(this._follow, want, a.hw, dt);
    const held = guardPlate(a, this._age, this._follow);
    this._plate = covered ? held : null;
    const p = guardPose({
      shown: this._shown,
      wobble: this._wobble,
      knock: this._knock,
      side: this._side,
      r: a.hw * 0.5,
    });
    const swing = (sweepAt(this._age + 0.05, a.hw) - sweepAt(this._age, a.hw)) / 0.05 / a.hw;
    const k = p.scale;
    this._lid
      .setVisible(on && this._shown > 0.01 && p.alpha > 0.01)
      .setPosition(held.x + p.dx, held.y + p.dy - this._jolt * JOLT_PUSH * a.hh)
      .setAlpha(p.alpha)
      .setRotation(p.rot + swing * LEAN * this._shown + this._tip * this._jolt * TIP_RAD)
      .setScale(BAKED_SCALE * (a.hw / PLATE_HW) * k, BAKED_SCALE * (a.hh / PLATE_HH) * k);
    if (this._flashMs > 0) this._lid.setTintFill(0xffffff);
    else this._lid.clearTint();
  }

  private _drawClang(): void {
    const c = this._clangMs / CLANG_MS;
    this._clang
      .setVisible(c > 0)
      .setAlpha(Math.min(1, c * 2))
      .setScale(BAKED_SCALE * (0.7 + (1 - c) * 0.6))
      .setRotation((1 - c) * 0.6);
  }

  /** A bomb hit him at (px, py) with his guard `open`; `goal` is where the hint's drop flies. */
  hit(px: number, py: number, open: boolean, goal: () => { x: number; y: number }): void {
    const shot = currentShot();
    if (!this._on || !shot) return;
    if (shot.kind !== 'lob') {
      const perfect = shot.kind === 'perfect';
      playShotPing(perfect ? 1 : shot.power * 0.7);
      this._fx.ring(px, py, perfect ? 1.9 : 1.2, COLOUR.sunnyGold);
      if (perfect) this._fx.ring(px, py, 2.6, COLOUR.cloud);
      if (!open) this._knock = 1;
      return;
    }
    this._lobs++;
    if (open) playLobThud();
    else {
      // Past the plate onto him while his guard is up: a tink and a little cloud ring.
      playGuardTink();
      this._fx.ring(px, py, 0.8, COLOUR.cloud);
      this._fx.splash(px, py - 10, 4, 0.5, COLOUR.waterBlue);
    }
    this._maybeHint(goal);
  }

  /**
   * A quick lob met the plate at (x, y) and bounces off along (dx, dy) for `flyS` seconds: a white
   * flash, a ring, a clang star, a jolt and a tip toward the hit, sparks, the clang and the bomb flying off stage. It counts
   * toward the drag-back hint as a lob on him always has; it hurts, pays and counts nothing else.
   */
  deflect(
    x: number,
    y: number,
    out: { dx: number; dy: number; flyS: number },
    look: BombLook,
    goal: () => { x: number; y: number },
  ): void {
    if (!this._on) return;
    playGuardTink();
    waterSound.impact('metal', (x - view.centreX) / (view.width / 2), 0.6);
    this._wobble = 1;
    this._jolt = 1;
    this._flashMs = FLASH_MS;
    this._tip = this._plate ? Math.sign(x - this._plate.x) || 1 : 1;
    this._clangMs = CLANG_MS;
    this._clang.setPosition(x, y);
    this._fx.ring(x, y, 1.1, COLOUR.sunnyGold);
    this._fx.splash(x, y, 6, 0.7, COLOUR.sunnyGold);
    this._fx.splash(x, y, 3, 0.5, COLOUR.cloud);
    this._ricochet.launch(look, x, y, out.dx, out.dy, out.flyS);
    this._lobs++;
    this._maybeHint(goal);
  }

  private _maybeHint(goal: () => { x: number; y: number }): void {
    if (hintShown) return;
    const save = saveManager.load();
    const taught = save.teachDone.includes(HINT.teachKey);
    if (!hintDue(this._lobs, HINT.afterLobs, taught)) return;
    hintShown = true;
    saveManager.save({ ...save, teachDone: [...save.teachDone, HINT.teachKey] });
    new PullHint(this._scene, goal, HINT.loops);
  }

  destroy(): void {
    this._lid.destroy();
    this._clang.destroy();
    this._ricochet.destroy();
  }
}
