/**
 * The hook (`LauncherShop`'s two purchase sites): `offerPick(h, next, buy)` either calls `buy(next)` at
 * once (the automatic hand-over of 24 December: kill switch off, not a hand-over rung, the first of the
 * session, or the scene busy) or opens two painted cards in slow motion and calls `buy(chosen)` when a
 * half is tapped or 3.5 s pass. It is called every frame the purchase is due, so a pick already open
 * ignores further calls. No `gameplayStop` is sent: play is slowed, not stopped.
 */

import type Phaser from 'phaser';

import { claim, unclaim } from '../controls/schemeTypes';
import type { ExtrasHost } from '../CarnivalExtras';
import { LADDER } from '../shop/launcherEconomy';
import { isHandover } from '../shop/handover';
import { saveManager } from '../../../systems/SaveManager';
import { calmRush, holdRush } from '../rush/attachRush';
import { POLISH_HOLD_S } from '../rush/rush.data';
import { PICK, PICK_ON } from './pick.data';
import { PickCards } from './PickCards';
import { pickSettled } from './pickFunnel';
import { pickAllowed, pickOffer, pickResult, type Side } from './pickRules';

let _handovers = 0;
let _active: PickRun | null = null;

class PickRun {
  private readonly _cards: PickCards;
  private readonly _t0: number;
  private _press: Side | null = null;
  private _done = false;
  private readonly _tick = (): void => this._frame();

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _h: ExtrasHost,
    private readonly _ids: readonly [string, string],
    private readonly _buy: (id: string) => void,
  ) {
    this._t0 = _scene.time.now;
    this._cards = new PickCards(_scene, _ids);
    calmRush(POLISH_HOLD_S * 1000 * 2);
    this._cards.onPress = (side, id) => {
      // Every press on the cards is claimed, so no scheme turns it into a throw; only a late one chooses.
      claim(id);
      if (_scene.time.now - this._t0 < PICK.ignoreMs) return;
      this._press = side;
    };
    this._cards.onRelease = (id) => unclaim(id);
    _scene.events.on('update', this._tick);
    _scene.events.once('shutdown', () => this.cancel());
  }

  private _frame(): void {
    if (this._done) return;
    const s = this._h.pieces.state;
    s.slowScale = PICK.slowScale;
    s.slowMs = Math.max(s.slowMs, 200);
    this._cards.setLeft(1 - (this._scene.time.now - this._t0) / PICK.autoMs);
    const r = pickResult(this._scene.time.now - this._t0, this._press);
    if (!r) return;
    this._done = true;
    s.slowScale = 0;
    s.slowMs = 0;
    pickSettled(r.how);
    holdRush(POLISH_HOLD_S * 1000);
    this._scene.events.off('update', this._tick);
    const id = this._ids[r.side === 'left' ? 0 : 1];
    this._cards.leave(() => {
      if (_active === this) _active = null;
      this._buy(id);
    });
  }

  cancel(): void {
    this._scene.events.off('update', this._tick);
    this._h.pieces.state.slowScale = 0;
    this._cards.destroy();
    if (_active === this) _active = null;
    this._done = true;
  }
}

/** Offers the pick for hand-over `next`, or buys it as before; see the file's note. */
export function offerPick(h: ExtrasHost, next: string, buy: (id: string) => void): void {
  if (_active) return;
  const p = h.pieces;
  const s = p.state;
  const handover = isHandover(next);
  const two = PICK_ON && handover ? pickOffer(saveManager.load().unlockedGuns, LADDER) : null;
  const before = _handovers;
  if (handover) _handovers++;
  const ok =
    two !== null &&
    pickAllowed({
      handoversBefore: before,
      boss: !!p.boss(),
      bossUp: false,
      cardUp: s.mode !== 'play' || !s.live,
      coldOpen: s.coldOpenHolds || s.freezeMs > 0,
      finale: h.placeId === 'finale',
      winMoment: !!p.cage()?.active,
    });
  if (!ok || !two) return buy(next);
  _active = new PickRun(h.scene, h, two, buy);
}

/** For tests and a scene's end: forgets the session's count and any open pick. */
export function resetPick(): void {
  _active?.cancel();
  _active = null;
  _handovers = 0;
}
