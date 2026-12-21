/** The chorus's beat halos: LightShow, used as it is, over adapters for the returned musicians. Switched on by `chorus` only. */

import type Phaser from 'phaser';

import { resolveScore } from '../../../audio/scores';
import type { Granny } from '../../../entities/granny/Granny';
import type { Spinner } from '../../../entities/spinner/Spinner';
import { SpinnerState } from '../../../entities/spinner/spinner.types';
import { LightShow } from '../../game/LightShow';
import type { CastMember } from '../restore.types';
import { CHORUS_GLOW_COLOUR } from './calm.data';

/** The few things LightShow reads of a spinner, filled from a returned musician. */
interface HaloSeat {
  readonly x: number;
  readonly y: number;
  readonly def: { readonly r: number };
  readonly playingState: SpinnerState;
}

/** The one thing LightShow asks of Granny. */
const STILL_GRANNY = { setBeatBob: (): void => undefined };

export class ChorusLights {
  private readonly _show: LightShow;
  private _seats: HaloSeat[] = [];

  constructor(
    scene: Phaser.Scene,
    worldId: string,
    private readonly _members: () => readonly CastMember[],
  ) {
    this._show = new LightShow({
      scene,
      spinners: () => this._seats as unknown as readonly Spinner[],
      granny: STILL_GRANNY as unknown as Granny,
      bpm: resolveScore(worldId).bpm,
      colour: CHORUS_GLOW_COLOUR,
    });
  }

  /** One frame of the beat halos for the musicians who are back. */
  update(time: number): void {
    this._seats = this._members().map((m) => ({
      x: m.x,
      y: m.y,
      def: { r: m.r },
      playingState: m.state === 'back' ? SpinnerState.FULL : SpinnerState.STOPPED,
    }));
    this._show.update(time, false);
  }

  /** Puts the halos away. */
  destroy(): void {
    this._show.rest();
  }
}
