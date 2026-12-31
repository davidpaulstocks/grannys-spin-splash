/** A boss's defeat on the stage: a white freeze-frame, a stagger with stuffing flying, then it falls away or poofs out where the player can see it go. */

import { COLOUR } from '../../utils/colour';
import { view } from '../../utils/view';
import type { CarnivalFx } from './CarnivalFx';
import type { CarnivalTarget } from './CarnivalTarget';
import { placeBossOf } from './bosses/placeBossRules';
import {
  DEFEAT,
  defeatLook,
  exitFor,
  WON_FREEZE_MS,
  wonLook,
  type DefeatExit,
} from './bossDefeatRules';
import { currentWin, rewardSeam } from './reward/rewardSeam';
import { rewardOn } from './reward/rewardSwitch';

const STUFFING_EVERY_MS = 90;
const POOF_AT = 0.7;

/** How long the world holds still on the killing blow: shorter when the Big Win takes it. */
export function blowFreezeMs(): number {
  return rewardOn() && rewardSeam.bigWin ? WON_FREEZE_MS : DEFEAT.freezeMs;
}

export class BossDefeat {
  private readonly _exit: DefeatExit;
  private _ms = 0;
  private _stuff = 0;
  private _poofed = false;
  private _hidden = false;
  private readonly _prev: CarnivalTarget['onPlace'];

  constructor(
    private readonly _t: CarnivalTarget,
    private readonly _fx: CarnivalFx,
    placeId: string,
  ) {
    this._exit = exitFor(placeBossOf(placeId)?.archetype);
    this._prev = _t.onPlace;
    // Beaten: its hit points read 0 from here, which takes its grumpy ring and threat bubble down (TargetMark).
    _t.hp = 0;
    _t.onPlace = (img) => {
      this._prev?.(img);
      // A Big Win on his fall: he holds still, then he is gone in its burst.
      const win = currentWin();
      const look = win
        ? wonLook(win.clock.ms)
        : defeatLook(this._ms, this._exit, view.height * DEFEAT.fallScreens);
      img
        .setPosition(img.x + look.dx, img.y + look.dy)
        .setRotation(img.rotation + look.rot)
        .setScale(img.scaleX * look.scale, img.scaleY * look.scale)
        .setAlpha(look.alpha);
      if (look.flash) img.setTintFill(0xffffff);
      if (this._hidden || look.alpha <= 0) img.setVisible(false);
    };
  }

  /** Advances by `dtMs` (world time, so the freeze holds it). True once it has gone. */
  update(dtMs: number): boolean {
    this._ms += dtMs;
    const t = this._t;
    if (currentWin()) return this._ms >= DEFEAT.totalMs;
    if (this._ms >= DEFEAT.freezeMs && this._ms < DEFEAT.staggerEndMs) {
      this._stuff -= dtMs;
      if (this._stuff <= 0) {
        this._stuff = STUFFING_EVERY_MS;
        this._fx.splash(t.x + (Math.random() - 0.5) * t.size * 0.6, t.y, 3, 0.8, COLOUR.sunnyGold);
        this._fx.confetti(t.x, t.y - t.size * 0.2, 4);
      }
    }
    const look = defeatLook(this._ms, this._exit, view.height * DEFEAT.fallScreens);
    if (this._exit === 'poof' && look.exitK >= POOF_AT && !this._poofed) {
      this._poofed = true;
      this._fx.ring(t.x, t.y, 4, COLOUR.cloud);
      this._fx.confetti(t.x, t.y, 30);
      this._fx.splash(t.x, t.y, 16, 1.4, COLOUR.cloud);
    }
    if (this._exit === 'fall' && look.exitK > 0.2 && !this._poofed) {
      this._poofed = true;
      this._fx.ring(t.x, t.y, 2, COLOUR.danger);
    }
    if (this._ms >= DEFEAT.totalMs) {
      this._hidden = true;
      t.image.setVisible(false);
      return true;
    }
    return false;
  }

  /** Puts the target's own look back. */
  destroy(): void {
    this._t.onPlace = this._prev;
  }
}
