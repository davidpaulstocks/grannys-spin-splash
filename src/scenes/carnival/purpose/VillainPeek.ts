/**
 * The one who keeps the cage: once the cage lands in its corner the place's villain rises over its
 * side and gloats, then sinks out of sight; every time a padlock breaks he pops up
 * again, upset, and sinks. Cage, villain and musician read as one story, with no words. One picture.
 */

import Phaser from 'phaser';

import { targetKey } from '../carnivalLoad';
import { bossRowFor } from '../bosses/placeBossRules';
import { targetDef } from '../targets.data';
import { PEEK } from './purpose.data';

/** Over the cage (`ArcStage`: lock 5), beside it, like a guard: behind the bars he hid under the backdrop of some worlds. */
const DEPTH = 5.55;

type Mood = 'gloat' | 'upset';

export class VillainPeek {
  private readonly _img: Phaser.GameObjects.Image | null;
  private readonly _keys: Readonly<Record<Mood, string>>;
  private _mood: Mood = 'gloat';
  /** Ms into the current appearance, and how long it holds before sinking (-1: hidden). */
  private _ms = -1;
  private _holdMs = 0;

  constructor(scene: Phaser.Scene, placeId: string, round: number) {
    const def = targetDef(bossRowFor(placeId, round).defId);
    const has = (k: string | undefined): k is string => !!k && scene.textures.exists(k);
    const idle = def.poses?.idle ?? targetKey(def.art);
    const laugh = [def.poses?.laugh, def.poses?.windup, idle].find(has) ?? idle;
    const hurt = [def.poses?.hurt, def.hurt, idle].find(has) ?? idle;
    this._keys = { gloat: laugh, upset: hurt };
    this._img = has(idle) ? scene.add.image(0, 0, laugh).setDepth(DEPTH).setVisible(false) : null;
  }

  /** He rises: gloating (the cage has just landed) or upset (a padlock broke). */
  show(mood: Mood): void {
    if (!this._img) return;
    this._mood = mood;
    this._img.setTexture(this._keys[mood]);
    // Already up: carry on from the top, do not rise again.
    this._ms = this._ms >= 0 && this._ms < this._holdMs ? PEEK.riseMs : 0;
    this._holdMs = mood === 'gloat' ? PEEK.gloatMs : PEEK.upsetMs;
  }

  /** One frame beside the cage centred at (x, y), `cageH` tall; `away` hides him at once (the boss is out, the climax). */
  update(dtMs: number, cage: { x: number; y: number; h: number } | null, away: boolean): void {
    const img = this._img;
    if (!img) return;
    if (this._ms < 0 || !cage || away) {
      img.setVisible(false);
      if (away) this._ms = -1;
      return;
    }
    this._ms += dtMs;
    const end = this._holdMs + PEEK.sinkMs;
    if (this._ms >= end) {
      this._ms = -1;
      img.setVisible(false);
      return;
    }
    const up =
      this._ms < PEEK.riseMs
        ? Phaser.Math.Easing.Back.Out(this._ms / PEEK.riseMs)
        : this._ms < this._holdMs
          ? 1
          : 1 - Phaser.Math.Easing.Quadratic.In((this._ms - this._holdMs) / PEEK.sinkMs);
    const h = cage.h * PEEK.heightShare;
    const bob = Math.sin((this._ms / 1000) * PEEK.bobPerS * Math.PI * 2) * PEEK.bobPx;
    const shake = this._mood === 'upset' ? Math.sin(this._ms / 22) * 3 : 0;
    const restY = cage.y + cage.h * PEEK.dy;
    img
      .setVisible(true)
      .setPosition(cage.x + cage.h * PEEK.dx + shake, restY + (1 - up) * h * 0.7 + bob)
      .setScale(h / Math.max(1, img.height))
      .setAlpha(Math.min(1, up * 1.4))
      .setRotation(this._mood === 'gloat' ? 0.12 : -0.1);
  }

  destroy(): void {
    this._img?.destroy();
  }
}
