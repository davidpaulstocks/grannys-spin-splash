/**
 * The unlock moment's conductor (docs/CARNIVAL_UNLOCK_MOMENT_STRATEGY.md; `unlock`, on for the
 * Carnival): it listens to the shop's READY gate, to every landing and to the prize's show, and plays
 * the beats: OPEN at the player's splash, the dive, CATCH with the old launcher flown to the pip.
 * Input is never taken and nothing waits for a press. Writes the console lines of section 11 (never
 * funnel names). The parts each own their pictures; this class only times them.
 */

import Phaser from 'phaser';

import { rarityColour } from '../../../ui/gunRarity';
import { COLOUR } from '../../../utils/colour';
import { setDebugHook } from '../../../utils/debugHook';
import { view } from '../../../utils/view';
import type { ExtrasHost } from '../CarnivalExtras';
import { activeJeopardy } from '../jeopardy/jeopardyRuntime';
import { launcherDef, sideKey } from '../launchers/launcherDefs';
import type { LauncherPrize } from '../prize/LauncherPrize';
import { fetchPrizeArt } from '../prize/prizeArt';
import { priceOf, rarityRank } from '../shop/launcherEconomy';
import type { LauncherShop } from '../shop/LauncherShop';
import { rigTuning } from '../../show/rig/rigRules';
import { CatchFx } from './CatchFx';
import { OldLauncherFlight } from './OldLauncherFlight';
import { openStage } from './openStage';
import { PowerShot } from './PowerShot';
import { TagDriver } from './TagDriver';
import { WarmGlow, type GlowState } from './WarmGlow';
import type { Opening } from './ReadyGate';
import { CATCH, LOG, OPEN, WARM } from './unlock.data';
import { feelOf, type UnlockFeel } from './unlockRules';

/** A launcher's tier colour (gold when it is not in the catalogue). */
function colourOf(id: string): number {
  const gun = launcherDef(id);
  return gun ? rarityColour(gun.rarity) : COLOUR.sunnyGold;
}

/** A moment under way: from the opening to the catch. */
interface Show {
  readonly id: string;
  readonly oldId: string;
  readonly rank: number;
  readonly colour: number;
  readonly feel: UnlockFeel;
  /** When it opened, on the moment's own clock (real ms); when the old launcher lifts (-1: not yet due). */
  readonly t0: number;
  oldAt: number;
  oldGone: boolean;
}

export class UnlockMoment {
  private _clock = 0;
  private _show: Show | null = null;
  /** The launcher whose READY has been written to the console. */
  private _readyLogged: string | null = null;
  private _hearts = -1;
  private _landings = 0;
  private readonly _catch: CatchFx;
  private readonly _old: OldLauncherFlight;
  private readonly _power: PowerShot;
  private readonly _glow: WarmGlow;
  private readonly _tag: TagDriver;
  /** The caught launcher's colour, while its power shot is loaded. */
  private _chargeColour = 0;
  /** The rig's top (the muzzle's y) at rest and at the swell's peak, for the debug read-out. */
  private _top = { rest: 0, peak: 0, caughtMs: 0 };
  private readonly _tick: (time: number, delta: number) => void;
  private readonly _shutdown = (): void => this._catch.settle();

  constructor(
    private readonly _h: ExtrasHost,
    private readonly _prize: LauncherPrize,
    private readonly _shop: LauncherShop,
  ) {
    const scene = _h.scene;
    this._catch = new CatchFx(scene, _h.fx, _h.pieces);
    this._old = new OldLauncherFlight(scene);
    this._power = new PowerShot(_h.fire, _h.pieces);
    this._glow = new WarmGlow(scene);
    this._tag = new TagDriver(scene, _h.pieces, _prize);
    this._power.onMega = () => this._catch.hop();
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
    _prize.onBegin = (id) => this._begun(id);
    _prize.onFly = (id) => this._diving(id);
    this._tick = (_t, delta) => this._frame(delta);
    scene.events.on(Phaser.Scenes.Events.UPDATE, this._tick);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this._shutdown);
    setDebugHook('__unlockDebug', {
      state: () => this.debugState(),
      fill: (share?: number) => this._fill(share),
      open: () => this._shop.gate?.force(),
    });
  }

  /** What the moment is doing, for the debug read-out. */
  debugState(): Record<string, unknown> {
    const v = this._shop.gate?.view;
    return {
      clock: Math.round(this._clock),
      show: this._show?.id ?? null,
      phase: this._prize.pose()?.phase ?? null,
      boost: rigTuning.boost,
      ...v,
      swelling: this._catch.swelling,
      armed: this._power.armed,
      glow: Math.round(this._glow.alpha * 100) / 100,
      tag: this._tag.shown,
      peakBoost: this._catch.peakBoost,
      top: this._top,
      launcherSplash: this._h.fire.launcher.splash,
      launcherSize: this._h.fire.launcher.size,
      shots: this._h.fire.shots,
      landings: this._landings,
      now: Math.round(this._h.scene.time.now),
    };
  }

  private _frame(deltaMs: number): void {
    this._clock += deltaMs;
    const v = this._shop.gate?.view;
    if (v?.ready && v.next && v.next !== this._readyLogged) {
      this._readyLogged = v.next;
      console.info(`${LOG} ready ${v.next}`);
      const m = this._h.fire.host.muzzle();
      this._h.fx.ring(m.x, m.y, WARM.readyRing, colourOf(v.next));
    }
    this._watchHearts();
    const show = this._show;
    if (show && show.oldAt >= 0 && this._clock >= show.oldAt && !show.oldGone) this._sendOld(show);
    this._catch.update(deltaMs);
    this._old.update(deltaMs);
    this._power.update(deltaMs);
    this._tag.update(deltaMs);
    const rig = this._h.pieces.rig();
    this._glow.update(
      deltaMs,
      this._glowState(),
      rig ? { muzzle: rig.muzzle(), forks: rig.forks() } : null,
    );
    this._measureTop();
  }

  /** What the glow shows: the charge after a catch, else WARM or READY in the next launcher's colour. */
  private _glowState(): GlowState {
    if (this._power.armed)
      return { mode: 'charge', share: 1, colour: this._chargeColour, dimmed: false };
    const v = this._shop.gate?.view;
    if (this._show || !v?.next) return { mode: 'off', share: 0, colour: 0, dimmed: false };
    const mode = v.share >= 1 ? 'ready' : v.share >= WARM.fromShare ? 'warm' : 'off';
    return { mode, share: v.share, colour: colourOf(v.next), dimmed: v.dimmed };
  }

  /** A heart lost during the moment: the tier's glow gives way to red at once. */
  private _watchHearts(): void {
    const hearts = activeJeopardy()?.health.hearts ?? -1;
    if (hearts >= 0 && this._hearts >= 0 && hearts < this._hearts) this._catch.heartLost();
    this._hearts = hearts;
  }

  /** A bolt landed: the gate learns of it. */
  private _landed(x: number, y: number): void {
    this._landings++;
    this._shop.gate?.land(x, y, this._h.scene.time.now);
    this._power.landed(x, y);
  }

  /** The shop has bought `id` and the moment opens: at the player's splash, or from the pouch. */
  private _open(id: string, open: Opening): void {
    const p = this._h.pieces;
    const rank = rarityRank(id);
    const colour = colourOf(id);
    const feel = feelOf(rank);
    const oldId = p.gunId();
    this._show = { id, oldId, rank, colour, feel, t0: this._clock, oldAt: -1, oldGone: false };
    fetchPrizeArt(p.scene, [oldId]);
    const from = open.at ?? this._h.fire.host.muzzle();
    this._prize.present(id, from, colour, rank, openStage(p, id, open, feel, false));
    console.info(`${LOG} open ${id} by=${open.by}`);
  }

  /** The prize's picture pops out: the edges glow, the creatures hop. */
  private _begun(id: string): void {
    const show = this._show;
    if (!show || show.id !== id) return;
    this._catch.open(show.colour, show.feel);
    this._tag.open(id, show.rank, show.colour);
  }

  /** It starts its dive: the old launcher lifts `CATCH.oldLeadMs` before the new one lands. */
  private _diving(id: string): void {
    const show = this._show;
    if (!show || show.id !== id) return;
    show.oldAt = this._clock + OPEN.flyMs - CATCH.oldLeadMs;
    this._tag.dive();
  }

  /** The old launcher flies from her hands to the pip (to the top-right corner while the bar is aside). */
  private _sendOld(show: Show): void {
    show.oldGone = true;
    const rig = this._h.pieces.rig();
    const from = rig?.hands() ?? this._h.fire.host.muzzle();
    const to = this._shop.steppedAside
      ? { x: view.right - CATCH.cornerInPx, y: view.top + CATCH.cornerInPx }
      : this._shop.pip.point();
    this._old.fly(sideKey(show.oldId), from, to, () => this._shop.pip.pulse());
  }

  /** The launcher reached her hands: the swell, the rings, the buzz. */
  private _caught(id: string): void {
    const show = this._show;
    if (!show || show.id !== id) return;
    if (!show.oldGone && show.oldId !== id) this._sendOld(show);
    const ms = Math.round(this._clock - show.t0);
    console.info(`${LOG} caught ${id} ms=${ms}`);
    const hands = this._h.pieces.rig()?.hands() ?? this._h.fire.host.muzzle();
    this._top = { rest: this._top.rest, peak: Number.POSITIVE_INFINITY, caughtMs: ms };
    this._catch.catch(hands, show.rank, show.colour, show.feel);
    this._tag.caught();
    this._power.arm(id, show.colour, show.feel.powerShots);
    this._chargeColour = show.colour;
    this._show = null;
  }

  /** Records the rig's top at the swell's peak and, once it has settled, at rest. */
  private _measureTop(): void {
    const y = this._h.pieces.rig()?.muzzle().y;
    if (y === undefined) return;
    if (this._catch.swelling) this._top.peak = Math.min(this._top.peak, y);
    else this._top.rest = y;
  }

  /** Debug: sets the gold to `share` of what the next launcher needs (all of it by default). */
  private _fill(share = 1): void {
    const next = this._shop.gate?.view.next;
    if (next) this._h.pieces.state.gold = Math.ceil(priceOf(next, view.portrait) * share);
  }

  destroy(): void {
    const scene = this._h.scene;
    scene.events.off(Phaser.Scenes.Events.UPDATE, this._tick);
    scene.events.off(Phaser.Scenes.Events.SHUTDOWN, this._shutdown);
    this._shop.onUnlock = null;
    this._prize.onBegin = null;
    this._prize.onFly = null;
    this._catch.destroy();
    this._old.destroy();
    this._power.destroy();
    this._glow.destroy();
    this._tag.destroy();
  }
}
