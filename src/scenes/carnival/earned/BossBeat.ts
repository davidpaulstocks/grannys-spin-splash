/**
 * The beat between the last pop and the boss: a freeze-frame, a drum hit and a crash, the screen darkening
 * a little; then, the moment the boss is on the stage, a puff of smoke and a kick where he lands and the
 * darkness lifts. If no boss comes the darkness lifts by itself.
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { COLOUR } from '../../../utils/colour';
import { COVER_WIDTH, view } from '../../../utils/view';
import type { CarnivalFx } from '../CarnivalFx';
import { EARNED } from './earned.data';

const GIVE_UP_MS = 3_200;
const PUFF_DROPS = 22;

export class BossBeat {
  private _dark: Phaser.GameObjects.Rectangle | null = null;
  private _ms = 0;
  on = false;
  /** How many beats have played (for the debug read-out). */
  played = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _fx: CarnivalFx,
    private readonly _light: boolean,
  ) {}

  /** The last creature has popped: freeze, drum, darken. Returns the freeze to put on the world, ms. */
  start(): number {
    this.on = true;
    this._ms = 0;
    this.played++;
    audioOrchestra.guestNote('timpani', null, EARNED.hitGain);
    audioOrchestra.guestNote('crash', null, EARNED.hitGain * 0.7);
    this._fx.kick(false);
    this._dark?.destroy();
    this._dark = this._scene.add
      .rectangle(view.centreX, view.centreY, COVER_WIDTH, COVER_WIDTH, COLOUR.ink, 1)
      .setAlpha(0)
      .setDepth(EARNED.depth - 1);
    this._scene.tweens.add({
      targets: this._dark,
      alpha: EARNED.darkAlpha,
      duration: EARNED.darkInMs,
    });
    return EARNED.freezeMs;
  }

  /** One frame; `boss` is where the boss stands once he is on the stage. */
  update(dtMs: number, boss: { x: number; y: number } | null): void {
    if (!this.on) return;
    this._ms += dtMs;
    if (boss) {
      this._fx.splash(boss.x, boss.y, this._light ? 8 : PUFF_DROPS, 1.8, COLOUR.cloud);
      this._fx.ring(boss.x, boss.y, 2.6, COLOUR.cloud);
      this._fx.ring(boss.x, boss.y, 1.6, COLOUR.sunnyGold);
      this._fx.kick(true);
      audioOrchestra.guestNote('bass_drum', null, EARNED.hitGain);
      this._lift();
    } else if (this._ms >= GIVE_UP_MS) this._lift();
  }

  private _lift(): void {
    this.on = false;
    const d = this._dark;
    this._dark = null;
    if (!d) return;
    this._scene.tweens.add({
      targets: d,
      alpha: 0,
      duration: EARNED.darkOutMs,
      onComplete: () => d.destroy(),
    });
  }

  destroy(): void {
    this._dark?.destroy();
    this._dark = null;
  }
}
