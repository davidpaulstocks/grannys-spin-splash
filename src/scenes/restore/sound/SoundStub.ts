/**
 * Lane 0's stub for sound/: opens the place's music when the scene opens (the bed and the hum, which
 * the browser lets sound on the first press) and gives each seat its soak as its charge in the mix.
 * Lane 7 replaces it with entrance calls, backdrop tones, the padlock accent, the chorus and `finish`.
 */

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { GAME_WIDTH } from '../../../config';
import { closeShowMusic, openShowMusic } from '../../show/showMusic';
import { seatPans } from '../../show/ShowWall';
import type { RestoreContext, SoundPort } from '../restore.types';

export class SoundStub implements SoundPort {
  private _open = false;

  constructor(private readonly _ctx: RestoreContext) {
    // Nothing in the stub.
  }

  get open(): boolean {
    return this._open;
  }

  start(): void {
    const { world, run } = this._ctx;
    openShowMusic(run.placeId, seatPans(world, run.musicians, GAME_WIDTH));
    this._open = true;
  }

  update(): void {
    const members = this._ctx.ports.cast.members;
    audioOrchestra.updateMix(members.map((m) => ({ charge: m.state === 'back' ? 1 : m.soak })));
  }

  destroy(): void {
    if (!this._open) return;
    this._open = false;
    audioOrchestra.stop();
    closeShowMusic();
  }
}
