/**
 * The unlock moment's conductor (docs/CARNIVAL_UNLOCK_MOMENT_STRATEGY.md; `unlock`, on for the
 * Carnival): it listens to the shop's READY gate, to every landing and to the prize's show, and plays
 * the beats: OPEN at the player's splash, the dive, CATCH with the old launcher flown to the pip.
 * Input is never taken and nothing waits for a press. Writes the console lines of section 11 (never
 * funnel names). The parts each own their pictures; this class only times them.
 */

import Phaser from 'phaser';

import { setDebugHook } from '../../../utils/debugHook';
import { PIP_IN_PLAY } from '../lineup/LineUpPip';
import { view } from '../../../utils/view';
import type { ExtrasHost } from '../CarnivalExtras';
import { activeJeopardy } from '../jeopardy/jeopardyRuntime';
import { launcherPictureWanted } from '../launchers/art/launcherLook';
import type { LauncherPrize } from '../prize/LauncherPrize';
import { fetchPrizeArt } from '../prize/prizeArt';
import { priceOf, rarityRank } from '../shop/launcherEconomy';
import type { LauncherShop } from '../shop/LauncherShop';
import { rigTuning } from '../../show/rig/rigRules';
import { CatchFx } from './CatchFx';
import { OldLauncherFlight } from './OldLauncherFlight';
import { bigMoment, openStage } from './openStage';
import { PowerShot } from './PowerShot';
import { NameDriver } from './NameDriver';
import { SpendBeat } from './spend/SpendBeat';
import { unlockSound } from './unlockSound';
import { ReadyCues, colourOf } from './ReadyCues';
import type { Opening } from './ReadyGate';
import { CATCH, LOG, OPEN } from './unlock.data';
/** The picture launcher `id` wears in the moment (its new card once its art is in; `launcherLook.ts`). */
const picKeyOf = (id: string): string => launcherPictureWanted(id, 'card').key;
import { feelOf, type UnlockFeel } from './unlockRules';

/** A moment under way: from the opening to the catch. */
interface Show {
  readonly id: string;
  readonly oldId: string;
  readonly rank: number;
  readonly colour: number;
  readonly feel: UnlockFeel;
  /** A tier's first launcher, or the player's first unlock ever: the long version. */
  readonly big: boolean;
  /** When it opened, on the moment's own clock (real ms); when the old launcher lifts (-1: not yet due). */
  readonly t0: number;
  oldAt: number;
  oldGone: boolean;
  /** Where it is held up (the present drops there), and what was paid and is left. */
  readonly held: { readonly x: number; readonly y: number; readonly w: number };
  readonly price: number;
  readonly left: number;
}

export class UnlockMoment {
  private _clock = 0;
  private _show: Show | null = null;
  private _hearts = -1;
  private _landings = 0;
  private readonly _catch: CatchFx;
  private readonly _old: OldLauncherFlight;
  private readonly _power: PowerShot;
  private readonly _cues: ReadyCues;
  private readonly _tag: NameDriver;
  private readonly _spend: SpendBeat;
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
    this._cues = new ReadyCues(scene, _h.fx, _h.pieces);
    this._tag = new NameDriver(scene, _h.pieces, _prize);
    this._spend = new SpendBeat(scene, _h.fx);
    this._spend.onReveal = () => this._revealed();
    this._power.onMega = () => {
      this._catch.hop();
      unlockSound.boom();
    };
    this._power.onRelease = () => unlockSound.whoosh();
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
      glow: this._cues.glow,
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
    this._watchHearts();
    const show = this._show;
    if (show && show.oldAt >= 0 && this._clock >= show.oldAt && !show.oldGone) this._sendOld(show);
    this._catch.update(deltaMs);
    this._old.update(deltaMs);
    this._power.update(deltaMs);
    this._spend.update(deltaMs);
    this._spend.cover(this._prize, this._show !== null);
    this._tag.update(deltaMs, this._shop.gate?.view);
    this._cues.update(deltaMs, this._shop.gate?.view, {
      showing: this._show !== null,
      charged: this._power.armed,
      chargeColour: this._chargeColour,
    });
    this._measureTop();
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
    const big = bigMoment(id);
    const feel = feelOf(rank, big);
    const oldId = p.gunId();
    const t0 = this._clock;
    const stage = openStage(p, id, open, feel, big);
    const price = priceOf(id, view.portrait);
    const left = Math.floor(p.state.gold);
    this._show = {
      id,
      oldId,
      rank,
      colour,
      feel,
      big,
      t0,
      oldAt: -1,
      oldGone: false,
      held: stage.held,
      price,
      left,
    };
    fetchPrizeArt(p.scene, [oldId]);
    const from = open.at ?? this._h.fire.host.muzzle();
    this._prize.present(id, from, colour, rank, stage);
    console.info(`${LOG} open ${id} by=${open.by}${big ? ' big' : ''}`);
  }

  /** The prize's show begins (t0): the present drops in and the gold pours (SPEND). */
  private _begun(id: string): void {
    const show = this._show;
    if (!show || show.id !== id) return;
    this._tag.open(id, show.rank, show.colour);
    const from = this._shop.purse?.point() ?? this._shop.picture;
    const a = {
      id,
      price: show.price,
      left: show.left,
      rank: show.rank,
      colour: show.colour,
      picKey: picKeyOf(id),
    };
    this._spend.start(a, show.held, from);
  }

  /** REVEAL: the present bursts, the launcher springs out over its rays, the edges glow, the creatures hop, its name slams in. */
  private _revealed(): void {
    const show = this._show;
    if (!show) return;
    this._catch.open(show.colour, show.feel, show.big);
    unlockSound.chime(show.rank, show.feel.shimmer, show.big);
    this._tag.reveal();
  }

  /** It starts its dive: the old launcher lifts `CATCH.oldLeadMs` before the new one lands. */
  private _diving(id: string): void {
    const show = this._show;
    if (!show || show.id !== id) return;
    show.oldAt = this._clock + OPEN.flyMs - CATCH.oldLeadMs;
    this._tag.dive();
  }

  /** The old launcher flies from her hands to the pip (to the top-right corner while the bar is aside or the pip is off). */
  private _sendOld(show: Show): void {
    show.oldGone = true;
    const rig = this._h.pieces.rig();
    const from = rig?.hands() ?? this._h.fire.host.muzzle();
    const to =
      this._shop.steppedAside || !PIP_IN_PLAY
        ? { x: view.right - CATCH.cornerInPx, y: view.top + CATCH.cornerInPx }
        : this._shop.pip.point();
    this._old.fly(picKeyOf(show.oldId), from, to, () => this._shop.pip.pulse());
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
    unlockSound.tada(show.feel.boom, show.feel.cymbal);
    this._tag.caught(show.oldId);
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
    this._cues.destroy();
    this._tag.destroy();
    this._spend.destroy();
  }
}
