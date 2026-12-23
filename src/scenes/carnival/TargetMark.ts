/** The one visual language of "splash everything": a grumpy target wears a pulsing red-brown ring, a steam puff and a bubble showing what it threatens; a singer has a note sparkle. No health, no colours to learn. */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../utils/bake';
import type { CarnivalTarget } from './CarnivalTarget';
import { isLocked } from './controls/lock/lockRegistry';
import { activeJeopardy } from './jeopardy/jeopardyRuntime';
import { MARK_ART, bakeMarkArt } from './markArt';
import { AURA } from './splash.data';
import { isSinger, isThreat, markIcon, markShown } from './splashRules';
import { simpleOn } from './verb/verbArms';

const DEPTH = 9;
const STEAM_RISE_PX = 38;
const STEAM_CYCLE_S = 1.1;

export class TargetMark {
  private readonly _parts: Phaser.GameObjects.Image[] = [];
  private _ring: Phaser.GameObjects.Image | null = null;
  private _bubble: Phaser.GameObjects.Image | null = null;
  private _steam: Phaser.GameObjects.Image | null = null;
  private _sparkle: Phaser.GameObjects.Image | null = null;
  private _t = 0;
  private _lockFade = 0;

  /** The mark for `t`, or null when it needs none (a plain character). */
  static make(scene: Phaser.Scene, t: CarnivalTarget): TargetMark | null {
    const kind = t.def.kind;
    // Kept simple: "splash everything" needs no kinds told apart, so nothing wears a mark.
    if (simpleOn() || (!isThreat(kind, t.isBoss) && !isSinger(kind))) return null;
    bakeMarkArt(scene);
    return new TargetMark(scene, t);
  }

  private constructor(scene: Phaser.Scene, t: CarnivalTarget) {
    const add = (key: string, depth: number): Phaser.GameObjects.Image => {
      const img = scene.add
        .image(0, 0, key)
        .setDepth(depth)
        .setScale(BAKED_SCALE)
        .setVisible(false);
      this._parts.push(img);
      return img;
    };
    if (isSinger(t.def.kind)) {
      this._sparkle = add(MARK_ART.sparkle, DEPTH + 3);
      return;
    }
    this._ring = add(MARK_ART.aura, DEPTH);
    this._steam = add(MARK_ART.steam, DEPTH + 2);
    const icon = markIcon(t.def.kind, t.isBoss, activeJeopardy() !== null);
    if (icon !== 'none') this._bubble = add(MARK_ART[icon], DEPTH + 3);
  }

  /** Follows `t` for `dt` seconds; shows only while it is alive on the wall. */
  update(t: CarnivalTarget, dt: number): void {
    this._t += dt;
    const on = markShown(t.alive, t.state === 'live', t.isBoss, t.hp);
    for (const p of this._parts) p.setVisible(on);
    if (!on) return;
    const s = t.size;
    const k = Math.sin(this._t * AURA.pulseHz * Math.PI * 2);
    // Under the lock-on's brackets the grumpy ring steps back (it grows wide and fades) so the two never crowd.
    this._lockFade += ((isLocked(t.id) ? 1 : 0) - this._lockFade) * Math.min(1, dt * 14);
    const back = this._lockFade;
    this._ring
      ?.setPosition(t.x, t.y)
      .setScale(
        (BAKED_SCALE * (s * AURA.share * (1 + AURA.pulseDepth * k) * (1 + 0.45 * back))) / 80,
      )
      .setAlpha(AURA.alpha * (0.7 + 0.3 * (k * 0.5 + 0.5)) * (1 - 0.9 * back));
    if (this._steam) {
      const f = (this._t % STEAM_CYCLE_S) / STEAM_CYCLE_S;
      this._steam
        .setPosition(t.x + s * 0.3, t.y - s * 0.3 - f * STEAM_RISE_PX)
        .setAlpha(1 - f)
        .setScale(BAKED_SCALE * (0.8 + f * 0.6));
    }
    this._bubble?.setPosition(t.x, t.y - s * AURA.bubbleLift + Math.sin(this._t * 4) * AURA.bob);
    if (this._sparkle) {
      const a = this._t * AURA.turns * Math.PI * 2 + t.id;
      this._sparkle
        .setPosition(
          t.x + Math.cos(a) * s * AURA.orbit * 0.7,
          t.y + Math.sin(a) * s * AURA.orbit * 0.7,
        )
        .setRotation(a * 2)
        .setAlpha(t.silenceMs > 0 ? 0.25 : 1);
    }
  }

  destroy(): void {
    for (const p of this._parts) p.destroy();
    this._parts.length = 0;
  }
}
