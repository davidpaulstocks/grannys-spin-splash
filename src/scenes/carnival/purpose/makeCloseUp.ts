/**
 * The cold open's close-up from its host (null when FREE YOUR FRIENDS is off or a world met again skips it):
 * it puts away the cage under his arm at the fling, draws the close-up until the corner cage takes over,
 * and, in the first place on the session's first warning, shows the one banner and points at the cage.
 */

import { CageHand } from '../CageHand';
import type { ColdOpenHost } from '../coldopen/ColdOpen';
import type { OpenKind } from '../coldopen/coldOpen.data';
import { cornerCageSpot } from '../coldopen/coldOpenHome';
import { beatStarts, type OpenState } from '../coldopen/coldOpenRules';
import type { VillainActor } from '../coldopen/VillainActor';
import { placeIndexOf } from '../rails/railIcons';
import { CageCloseUp } from './CageCloseUp';
import { closeUpDelayMs } from './closeUpRules';
import { rewardOn } from '../reward/rewardSwitch';
import { goalbarActive } from '../goalbar/goalbarActive';
import { shoutFree } from './freeBanner';
import { BANNER, PURPOSE_ON } from './purpose.data';
import { holdCage, noteBanner, noteLanded } from './signals';

export class CloseUpRun {
  private readonly _view: CageCloseUp;
  private readonly _hand: CageHand;
  private _hidden = false;

  constructor(
    private readonly _h: ColdOpenHost,
    private readonly _kind: OpenKind,
    readonly delayMs: number,
  ) {
    this._view = new CageCloseUp({
      scene: _h.scene,
      fx: _h.fx,
      audio: _h.audio,
      placeId: _h.placeId,
      bounds: _h.bounds,
      kind: _kind,
      growMs: 0,
      home: cornerCageSpot(_h.bounds),
    });
    this._hand = new CageHand(_h.scene);
    holdCage(_h.scene, true);
  }

  /** One frame of the warning (`s` already moved on), with the villain who flung it. */
  step(s: OpenState, dtMs: number, actor: VillainActor): void {
    if (this._view.done) return;
    const since = s.ms - beatStarts(s.times).fling;
    if (since >= 0 && !this._hidden) {
      this._hidden = true;
      actor.hideCarried();
    }
    this._view.paintFor(s.times.flingMs, since, dtMs, actor.carriedPoint());
    if (this._view.done) this._landed();
  }

  private _landed(): void {
    const scene = this._h.scene;
    holdCage(scene, false);
    noteLanded(scene);
    // The snatch says it by itself with the new win: no words and no hand over it.
    if (rewardOn()) return;
    if (this._kind !== 'full' || placeIndexOf(this._h.placeId) > 0) return;
    shoutFree(this._h.placeId, false);
    noteBanner(scene, scene.time.now);
    const home = cornerCageSpot(this._h.bounds);
    if (!goalbarActive()) this._hand.show(home.x, home.y + home.h * 0.35);
    // The warning may be over before the hand is: the scene's clock puts it away.
    scene.time.delayedCall(BANNER.handMs, () => this._hand.hide());
  }

  destroy(): void {
    holdCage(this._h.scene, false);
    this._hand.hide();
    this._view.destroy();
  }
}

export function makeCloseUp(h: ColdOpenHost, kind: OpenKind): CloseUpRun | null {
  const delay = closeUpDelayMs(kind, PURPOSE_ON);
  if (delay <= 0) return null;
  return new CloseUpRun(h, kind, delay);
}
