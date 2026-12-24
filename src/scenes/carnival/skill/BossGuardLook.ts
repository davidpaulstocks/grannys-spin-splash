/**
 * The boss's guard, shown in pictures: a shield (the painted knight's shield, a baked pot-lid shield
 * until it is in) held in front of him, between him and the shooter, a little below his weak point and
 * covering it, bobbing gently while it is closed (`shieldRules.heldShield`). A quick lob that meets it
 * ricochets off stage (`deflect`, `ShieldRicochet`). When he has thrown it swings up and
 * off like an opening door (the weak point open and glowing, a gold ring); it swings back when he
 * covers up. A quick lob on it bounces off with a white "clang" star, a jolt and a metal tink; a quick
 * lob on him lands with a soft thud; a pulled throw knocks the shield aside and rings out with a bright
 * ping and gold. After a few quick lobs, once ever, the hand shows the drag-back.
 */

import type Phaser from 'phaser';

import { playGuardTink, playLobThud, playShotPing } from '../../../audio/SFX';
import { saveManager } from '../../../systems/SaveManager';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import type { CarnivalFx } from '../CarnivalFx';
import { currentShot, skillOn } from './currentShot';
import { GUARD_ART, prepareGuardArt, shieldTexture } from './guardArt';
import { guardPose } from './guardPose';
import { heldShield, holdBob } from './shieldRules';
import { ShieldRicochet, type BombLook } from './ShieldRicochet';
import { PullHint } from './PullHint';
import { hintDue } from './pullHintRules';
import { HINT } from './skill.data';

const DEPTH = 13;
/** A ricochet's shove: the plate is pushed back this share of its radius. */
const JOLT_PUSH = 0.14;
/** It opens at this share a second (slow enough to be seen) and closes at that one. */
const OPEN_SPEED = 3.2;
const CLOSE_SPEED = 5;
const CLANG_MS = 240;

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
  private _age = 0;
  private readonly _on = skillOn();
  private readonly _ricochet: ShieldRicochet;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _fx: CarnivalFx,
  ) {
    prepareGuardArt(_scene);
    this._lid = _scene.add.image(0, 0, GUARD_ART.lid).setDepth(DEPTH).setVisible(false);
    this._clang = _scene.add
      .image(0, 0, GUARD_ART.clang)
      .setDepth(DEPTH + 1)
      .setVisible(false);
    this._ricochet = new ShieldRicochet(_scene);
  }

  /** Per frame: `on` while he can be hurt, `open` his guard down, `w` his weak point, `size` his, `line` the play line. */
  update(
    dt: number,
    on: boolean,
    open: boolean,
    w: { x: number; y: number; r: number },
    size: number,
    line: number,
  ): void {
    if (!this._on) return;
    this._age += dt;
    this._ricochet.update(dt);
    const covered = on && !open;
    if (on && open && !this._wasOpen) {
      // The shield swings away: the weak point is open.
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
    const plate = heldShield(w, size, line);
    const tex = shieldTexture(this._scene);
    if (this._lid.texture.key !== tex.key) this._lid.setTexture(tex.key);
    const p = guardPose({
      shown: this._shown,
      wobble: this._wobble,
      knock: this._knock,
      side: this._side,
      r: w.r,
    });
    const k = (plate.r / tex.r) * p.scale;
    const lift = holdBob(this._age, plate.r) * this._shown - this._jolt * JOLT_PUSH * plate.r;
    this._lid
      .setVisible(on && this._shown > 0.01 && p.alpha > 0.01)
      .setPosition(plate.x + p.dx, plate.y + p.dy + lift)
      .setAlpha(p.alpha)
      .setRotation(p.rot)
      .setScale(tex.baked ? BAKED_SCALE * k : k);
    this._clangMs = Math.max(0, this._clangMs - dt * 1000);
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
      playGuardTink();
      this._wobble = 1;
      this._clangMs = CLANG_MS;
      this._clang.setPosition(px, py);
      // The drop bounces back off the shield.
      this._fx.splash(px, py - 10, 5, 0.6, COLOUR.waterBlue);
    }
    this._maybeHint(goal);
  }

  /**
   * A quick lob met the closed shield at (x, y) and bounces off along (dx, dy) for `flyS` seconds: a
   * clang star, a jolt, a spray of sparks, the clang sound and the bomb flying off stage. It counts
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
    this._wobble = 1;
    this._jolt = 1;
    this._clangMs = CLANG_MS;
    this._clang.setPosition(x, y);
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
