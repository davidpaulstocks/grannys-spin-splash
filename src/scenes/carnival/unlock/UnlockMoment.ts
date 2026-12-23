/**
 * The unlock moment's conductor (docs/CARNIVAL_UNLOCK_MOMENT_STRATEGY.md; `unlock`, on for the
 * Carnival): it listens to the shop's READY gate, to every landing and to the prize's show, and plays
 * the beats: OPEN at the player's splash, the dive, CATCH. Input is never taken and nothing waits for
 * a press. Writes the console lines of section 11 (never funnel names).
 */

import Phaser from 'phaser';

import { rarityColour } from '../../../ui/gunRarity';
import { COLOUR } from '../../../utils/colour';
import { setDebugHook } from '../../../utils/debugHook';
import { view } from '../../../utils/view';
import type { ExtrasHost } from '../CarnivalExtras';
import { hudBottom } from '../hud/hudLayout';
import { launcherDef, sideKey } from '../launchers/launcherDefs';
import { playLineFor } from '../playArea';
import type { LauncherPrize } from '../prize/LauncherPrize';
import type { PrizeStage } from '../prize/prizeStage';
import { priceOf, rarityRank } from '../shop/launcherEconomy';
import type { LauncherShop } from '../shop/LauncherShop';
import type { Opening } from './ReadyGate';
import { LOG, OPEN } from './unlock.data';
import { openSpot, pouchSpot } from './unlockPlace';
import { feelOf, type UnlockFeel } from './unlockRules';

/** A moment under way: from the opening to the catch. */
interface Show {
  readonly id: string;
  readonly oldId: string;
  readonly rank: number;
  readonly colour: number;
  readonly feel: UnlockFeel;
  /** When it opened, on the moment's own clock (real ms). */
  readonly t0: number;
}

export class UnlockMoment {
  private _clock = 0;
  private _show: Show | null = null;
  /** The launcher whose READY has been written to the console. */
  private _readyLogged: string | null = null;
  private readonly _tick: (time: number, delta: number) => void;

  constructor(
    private readonly _h: ExtrasHost,
    private readonly _prize: LauncherPrize,
    private readonly _shop: LauncherShop,
  ) {
    const fire = _h.fire;
    const landed = fire.onLand;
    fire.onLand = (x, y) => {
      landed?.(x, y);
      this._landed(x, y);
    };
    _shop.onUnlock = (id, open) => this._open(id, open);
    const caught = _prize.onLanded;
    _prize.onLanded = (id) => {
      caught?.(id);
      this._caught(id);
    };
    this._tick = (_t, delta) => this._frame(delta);
    _h.scene.events.on(Phaser.Scenes.Events.UPDATE, this._tick);
    setDebugHook('__unlockDebug', {
      state: () => this.debugState(),
      fill: () => this._fill(),
      open: () => this._shop.gate?.force(),
    });
  }

  /** What the moment is doing, for the debug read-out. */
  debugState(): Record<string, unknown> {
    const v = this._shop.gate?.view;
    return { clock: this._clock, show: this._show?.id ?? null, ...v };
  }

  private _frame(deltaMs: number): void {
    this._clock += deltaMs;
    const v = this._shop.gate?.view;
    if (v?.ready && v.next && v.next !== this._readyLogged) {
      this._readyLogged = v.next;
      console.info(`${LOG} ready ${v.next}`);
    }
  }

  /** A bolt landed: the gate learns of it. */
  private _landed(x: number, y: number): void {
    this._shop.gate?.land(x, y, this._h.scene.time.now);
  }

  /** The shop has bought `id` and the moment opens: at the player's splash, or from the pouch. */
  private _open(id: string, open: Opening): void {
    const p = this._h.pieces;
    const rank = rarityRank(id);
    const gun = launcherDef(id);
    const colour = gun ? rarityColour(gun.rarity) : COLOUR.sunnyGold;
    const feel = feelOf(rank);
    this._show = { id, oldId: p.gunId(), rank, colour, feel, t0: this._clock };
    const field = {
      hudBottom: hudBottom(view),
      playLine: playLineFor(view.top, view.height, view.portrait),
    };
    const aspect = this._aspect(id);
    const boss = p.boss();
    const weak = boss && boss.state === 'fight' ? boss.weakNow() : null;
    const held = open.at
      ? openSpot(open.at, view, field, aspect, weak)
      : pouchSpot(view, field, aspect);
    const from = open.at ?? this._h.fire.host.muzzle();
    const stage: PrizeStage = {
      held,
      popMs: OPEN.popMs,
      flyAtMs: feel.flyAtMs,
      flyMs: OPEN.flyMs,
      slowMs: OPEN.slowMs,
      skipFromMs: OPEN.skipFromMs,
      depth: OPEN.depth,
      raysBelow: OPEN.raysBelow,
      raysScale: 1,
    };
    this._prize.present(id, from, colour, rank, stage);
    console.info(`${LOG} open ${id} by=${open.by}`);
  }

  /** The launcher reached her hands. */
  private _caught(id: string): void {
    const show = this._show;
    if (!show || show.id !== id) return;
    console.info(`${LOG} caught ${id} ms=${Math.round(this._clock - show.t0)}`);
    this._show = null;
  }

  /** The picture's height as a share of its width (the side picture's own, when it is in). */
  private _aspect(id: string): number {
    const tex = this._h.scene.textures;
    const key = sideKey(id);
    if (!tex.exists(key)) return OPEN.aspectFallback;
    const f = tex.getFrame(key);
    return f && f.width > 0 ? f.height / f.width : OPEN.aspectFallback;
  }

  /** Debug: gives the gold the next launcher needs. */
  private _fill(): void {
    const next = this._shop.gate?.view.next;
    const s = this._h.pieces.state;
    if (next) s.gold = Math.max(s.gold, priceOf(next, view.portrait));
  }

  destroy(): void {
    this._h.scene.events.off(Phaser.Scenes.Events.UPDATE, this._tick);
    this._shop.onUnlock = null;
  }
}
