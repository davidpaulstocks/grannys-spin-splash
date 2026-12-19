/**
 * The "one more!" state: once the second padlock has broken, a warm gold glow breathes on the
 * third padlock, brighter the nearer the band is to whole (its pips show the charge once the band
 * is big enough). A baked picture; nothing is drawn live. Rules: momentumRules.ts.
 */

import Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import type { ConcertRun } from '../concertFrame';
import type { ConcertKit } from '../concertKit.types';
import { concertLeaderSpotFor } from '../concertLeaderSpot';
import { padlockPoint } from '../padlockRules';
import { warmGlow } from '../teach/teachArt';
import { LAST_GLOW } from './momentum.data';
import { lastPadlockAlpha, lastPadlockGlows, lastPadlockScale } from './momentumRules';

export class LastPadlockGlow {
  private readonly _glow: Phaser.GameObjects.Image;

  constructor(
    private readonly _kit: ConcertKit,
    private readonly _run: ConcertRun,
  ) {
    this._glow = warmGlow(_kit.scene, LAST_GLOW.radius, LAST_GLOW.solid)
      .setDepth(LAST_GLOW.depth)
      .setVisible(false);
    _kit.scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this._glow.destroy());
  }

  /** True while the glow is on screen (dev tools). */
  get shown(): boolean {
    return this._glow.visible;
  }

  /** One frame (scene clock `now`, ms). */
  update(now: number): void {
    const { _kit: kit, _run: run } = this;
    const on = lastPadlockGlows(run.padlocks, kit.leader?.caged === true, run.leaving);
    if (!on) {
      if (this._glow.visible) this._glow.setVisible(false);
      return;
    }
    const at = padlockPoint(concertLeaderSpotFor(run.placeId), run.padlocks);
    this._glow
      .setPosition(at.x, at.y)
      .setScale(BAKED_SCALE * lastPadlockScale(now))
      .setAlpha(lastPadlockAlpha(now, kit.wall.spinners.length, run.totalSeats))
      .setVisible(true);
  }
}
