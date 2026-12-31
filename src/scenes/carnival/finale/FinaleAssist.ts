/**
 * The clear cage finale's never-stall rule (`FINALE_CLEAR`): from the moment the cage is the target the cue
 * shows; any throw by the player ends it (the chest's first-shot rule, or the bolt on the cage, frees the
 * singer); with no throw by `autoThrowMs` the launcher throws at the cage by itself along a dotted aim line,
 * and `backstopMs` later the cage frees itself whatever happened.
 */

import type Phaser from 'phaser';

import { FINALE_CLEAR as F } from './finale.data';
import { finaleSeam } from './finaleSeam';
import { FinaleCue } from './FinaleCue';

interface Pt {
  x: number;
  y: number;
}

/** What the finale needs of the scene's fire (read off the scene, as the attach modules do). */
interface FireLike {
  readonly shots: number;
  shootAt(x: number, y: number, o?: { exact?: boolean }): void;
  readonly host: { muzzle(): Pt };
  readonly scheme: { readonly variant: string };
}

/** What the finale should do this frame. */
export type AssistStep = 'wait' | 'free';

export class FinaleAssist {
  private _cue: FinaleCue | null = null;
  private _shots = 0;
  private _t = 0;
  private _thrown = false;
  private _done = false;

  constructor(private readonly _scene: Phaser.Scene) {}

  private get _fire(): FireLike | null {
    return (this._scene as unknown as { _fire?: FireLike | null })._fire ?? null;
  }

  /** The cage has just become the target. */
  start(): void {
    const fire = this._fire;
    this._t = 0;
    this._thrown = false;
    this._done = false;
    this._shots = fire?.shots ?? 0;
    this._cue?.destroy();
    this._cue = new FinaleCue(this._scene, fire?.scheme.variant === 'sling');
    this._cue.show();
    finaleSeam.taut = true;
  }

  /** One frame while the cage is the target; 'free' when the cage must free itself now. */
  update(dtMs: number, cage: Pt & { r: number }): AssistStep {
    const fire = this._fire;
    this._t += dtMs;
    if (!this._done && fire && fire.shots > this._shots) this._end();
    const muzzle = fire?.host.muzzle() ?? { x: cage.x, y: cage.y + 600 };
    const aiming = !this._thrown && this._t >= F.autoThrowMs - F.aimLineMs;
    this._cue?.update(dtMs, cage, muzzle, aiming && !this._done);
    if (F.autoThrow && !this._thrown && !this._done && this._t >= F.autoThrowMs) {
      this._thrown = true;
      this._end();
      // Counts as her throw: the chest's first-shot rule sees it and the bolt itself lands on the cage.
      fire?.shootAt(cage.x, cage.y, { exact: true });
    }
    return this._t >= F.autoThrowMs + F.backstopMs ? 'free' : 'wait';
  }

  /** The player (or the launcher) has thrown: the cue goes. */
  private _end(): void {
    this._done = true;
    this._cue?.hide();
  }

  /** The cage has opened: the cue goes (the band stays taut until `reset`, so it never slashes the freed moment). */
  stop(): void {
    this._done = true;
    this._cue?.destroy();
    this._cue = null;
  }

  /** A fresh round: the band rests slack again. */
  reset(): void {
    this.stop();
    finaleSeam.taut = false;
  }
}
