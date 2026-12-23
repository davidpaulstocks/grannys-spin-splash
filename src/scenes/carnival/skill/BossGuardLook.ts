/**
 * The boss's guard, shown in pictures: a riveted steel lid over his weak point while it is covered; it
 * pops off with a gold ring when he has thrown (the weak point open and glowing); quick lobs on the lid
 * go "tink" (grey sparks, a metal tink), quick lobs on him land with a soft thud, and pulled throws ring
 * out with a bright ping and gold. After a few quick lobs, once ever, the hand shows the drag-back.
 */

import type Phaser from 'phaser';

import { playGuardTink, playLobThud, playShotPing } from '../../../audio/SFX';
import { saveManager } from '../../../systems/SaveManager';
import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import type { CarnivalFx } from '../CarnivalFx';
import { currentShot, skillOn } from './currentShot';
import { PullHint } from './PullHint';
import { hintDue } from './pullHintRules';
import { HINT } from './skill.data';

const LID = 'skill-lid';
const LID_R = 56;
const DEPTH = 13;
const STEEL = 0xb8c0cc;
const TINK_GREY = 0xdde3ea;
/** The lid's show and hide, a share a second. */
const LID_SPEED = 7;

let hintShown = false;

export class BossGuardLook {
  private readonly _lid: Phaser.GameObjects.Image;
  private _shown = 0;
  private _wasOpen = true;
  private _wobble = 0;
  private _lobs = 0;
  private readonly _on = skillOn();

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _fx: CarnivalFx,
  ) {
    bakeGraphics(_scene, LID, LID_R + 4, (g) => {
      g.fillStyle(COLOUR.ink, 0.95).fillCircle(0, 0, LID_R);
      g.fillStyle(STEEL, 1).fillCircle(0, 0, LID_R - 6);
      g.fillStyle(0xe8edf3, 0.9).fillCircle(-14, -16, 16);
      g.lineStyle(5, COLOUR.ink, 0.7).lineBetween(-LID_R + 10, 6, LID_R - 10, 6);
      for (const [x, y] of [
        [-32, -24],
        [32, -24],
        [-32, 30],
        [32, 30],
      ] as const)
        g.fillStyle(COLOUR.ink, 0.85).fillCircle(x, y, 5);
    });
    this._lid = _scene.add.image(0, 0, LID).setDepth(DEPTH).setVisible(false);
  }

  /** Per frame: `on` while he can be hurt, `open` his guard down, `w` his weak point. */
  update(dt: number, on: boolean, open: boolean, w: { x: number; y: number; r: number }): void {
    if (!this._on) return;
    const covered = on && !open;
    if (on && open && !this._wasOpen) {
      // The lid pops off: the weak point is open.
      this._fx.ring(w.x, w.y, 1.6, COLOUR.sunnyGold);
      this._fx.splash(w.x, w.y, 6, 0.8, COLOUR.sunnyGold);
    }
    this._wasOpen = !on || open;
    this._shown = Math.max(0, Math.min(1, this._shown + (covered ? 1 : -1) * LID_SPEED * dt));
    this._wobble = Math.max(0, this._wobble - dt * 4);
    const wob = Math.sin(this._wobble * 40) * this._wobble * 0.35;
    this._lid
      .setVisible(this._shown > 0.01)
      .setPosition(w.x, w.y - (1 - this._shown) * w.r * 0.8)
      .setAlpha(this._shown)
      .setRotation(wob)
      .setScale(BAKED_SCALE * (w.r / LID_R) * 1.12 * (0.85 + 0.15 * this._shown));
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
      return;
    }
    this._lobs++;
    if (open) playLobThud();
    else {
      playGuardTink();
      this._wobble = 1;
      this._fx.ring(px, py, 0.55, TINK_GREY);
      this._fx.splash(px, py, 4, 0.5, TINK_GREY);
    }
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
  }
}
