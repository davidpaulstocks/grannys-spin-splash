/**
 * The hook (`LauncherShop`'s two purchase sites): `offerPick(h, next, buy)` either calls `buy(next)` at
 * once (the automatic hand-over of 24 December: kill switch off, not a hand-over rung, the first of the
 * session, or the scene busy) or opens two painted cards in slow motion (`PickCards`). A deliberate tap
 * on a card after the grace, or the clock at 8 s (the left card), settles it: the chosen card swells and
 * flies into Granny's hands while the world eases back to full speed, and `buy(chosen)` runs as it lands
 * (the prize then lands it at once: `pickHandoff.ts`). It is called every frame the purchase is due, so a
 * pick already open ignores further calls. No `gameplayStop` is sent: play is slowed, not stopped.
 */

import type Phaser from 'phaser';

import { setDebugHook } from '../../../utils/debugHook';
import type { ExtrasHost } from '../CarnivalExtras';
import { launcherDef } from '../launchers/launcherDefs';
import { LADDER, rarityRank } from '../shop/launcherEconomy';
import { isHandover } from '../shop/handover';
import { pickAllowed as pickSwitch } from '../reward/rewardSwitch';
import { saveManager } from '../../../systems/SaveManager';
import { calmRush, holdRush } from '../rush/attachRush';
import { POLISH_HOLD_S } from '../rush/rush.data';
import { unlockSound } from '../unlock/unlockSound';
import { PICK, PICK_ON } from './pick.data';
import { PickCards } from './PickCards';
import { pickSettled } from './pickFunnel';
import { markPickLanding } from './pickHandoff';
import { easeOutScale, pickAllowed, pickOffer, pickResult } from './pickRules';

let _handovers = 0;
let _active: PickRun | null = null;
/** The pointing hand shows on a session's first pick only. */
let _handShown = false;

class PickRun {
  readonly cards: PickCards;
  private readonly _t0: number;
  /** null while the cards are up; then the time the chosen card began its flight (or -1 before it). */
  private _flyAt: number | null = null;
  private _done = false;
  private readonly _tick = (): void => this._frame();

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _h: ExtrasHost,
    readonly ids: readonly [string, string],
    private readonly _buy: (id: string) => void,
  ) {
    this._t0 = _scene.time.now;
    const held = launcherDef(_h.pieces.gunId())?.powerRating ?? 0;
    this.cards = new PickCards(_scene, ids, held, !_handShown, () => this.elapsed);
    _handShown = true;
    // No bomb flies at her while she chooses (nor for a moment after the longest wait).
    calmRush(PICK.autoMs + POLISH_HOLD_S * 1000);
    unlockSound.cue();
    _scene.events.on('update', this._tick);
    _scene.events.once('shutdown', () => this.cancel());
  }

  get elapsed(): number {
    return this._scene.time.now - this._t0;
  }

  private _frame(): void {
    if (this._done) return;
    const s = this._h.pieces.state;
    if (this._flyAt === null) {
      s.slowScale = PICK.slowScale;
      s.slowMs = Math.max(s.slowMs, 200);
      this.cards.update(this.elapsed);
      const r = pickResult(this.elapsed, this.cards.chosen);
      if (r) this._settle(r.side, r.how);
      return;
    }
    if (this._flyAt < 0) return;
    // The world eases back to full speed from the flight's start (not a snap).
    const scale = easeOutScale(this._scene.time.now - this._flyAt);
    s.slowScale = scale;
    s.slowMs = Math.max(s.slowMs, 50);
    if (scale >= 1) this._finish();
  }

  private _settle(side: 'left' | 'right', how: 'tap' | 'auto'): void {
    this._flyAt = -1;
    pickSettled(how);
    const id = this.ids[side === 'left' ? 0 : 1];
    unlockSound.chime(rarityRank(id), false, false);
    const hands = (): { x: number; y: number } =>
      this._h.pieces.rig()?.hands() ?? this._h.fire.host.muzzle();
    this.cards.settle(
      side,
      hands,
      () => {
        this._flyAt = this._scene.time.now;
        unlockSound.whoosh();
      },
      () => {
        markPickLanding(id, hands());
        if (_active === this) _active = null;
        this._buy(id);
      },
    );
  }

  private _finish(): void {
    this._done = true;
    const s = this._h.pieces.state;
    s.slowScale = 0;
    s.slowMs = 0;
    holdRush(POLISH_HOLD_S * 1000);
    this._scene.events.off('update', this._tick);
  }

  cancel(): void {
    this._scene.events.off('update', this._tick);
    if (!this._done) {
      this._h.pieces.state.slowScale = 0;
      this._h.pieces.state.slowMs = 0;
    }
    if (this._flyAt === null || this._flyAt < 0) this.cards.destroy();
    if (_active === this) _active = null;
    this._done = true;
  }
}

/** True while a pick's cards are up or the chosen card is in flight (the chest waits for it). */
export function pickOpen(): boolean {
  return _active !== null;
}

/**
 * Offers the pick for hand-over `next`, or buys it as before; see the file's note. `fromChest`: the
 * villain's chest opens it (`chest/`), after his fall, so the scene's own checks give way to the chest's.
 */
export function offerPick(
  h: ExtrasHost,
  next: string,
  buy: (id: string) => void,
  fromChest = false,
): void {
  if (_active) return;
  const p = h.pieces;
  const s = p.state;
  const handover = isHandover(next);
  const two =
    PICK_ON && pickSwitch() && handover ? pickOffer(saveManager.load().unlockedGuns, LADDER) : null;
  const before = _handovers;
  if (handover) _handovers++;
  const ok =
    two !== null &&
    (fromChest ||
      pickAllowed({
        handoversBefore: before,
        boss: !!p.boss(),
        bossUp: false,
        cardUp: s.mode !== 'play' || !s.live,
        coldOpen: s.coldOpenHolds || s.freezeMs > 0,
        finale: h.placeId === 'finale',
        winMoment: !!p.cage()?.active,
      }));
  if (!ok || !two) return buy(next);
  _active = new PickRun(h.scene, h, two, buy);
  setDebugHook('__pickDebug', pickDebug);
}

/** For tests and a scene's end: forgets the session's count and any open pick. */
export function resetPick(): void {
  _active?.cancel();
  _active = null;
  _handovers = 0;
  _handShown = false;
}

/** Test read-out: the open pick's cards (logical boxes), its age and what it offers. */
const pickDebug = {
  state: (): Record<string, unknown> | null =>
    _active
      ? {
          ids: _active.ids,
          elapsed: Math.round(_active.elapsed),
          chosen: _active.cards.chosen,
          cards: _active.cards.layout.cards,
        }
      : null,
};
