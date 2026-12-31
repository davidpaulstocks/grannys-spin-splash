/**
 * The Big Win (docs/WIN_AND_WHEEL_PLAN_2026-12-31.md, section 4): everything a world is won with, on the killing blow. The
 * villain cracks with light and bursts into gold; in the same frame the cage flies from its corner to the middle, shakes,
 * explodes, and the friend lands front and centre; then the blaster he held hangs in the air with its price under it; the
 * gold counts up until the bank covers it and the one BUY button lights and waits for a press (after `WAIT.buyMs` it
 * presses itself); the money drains into the blaster and it drops into Granny's hands; the friend flies to the band. It
 * runs on the sequence's wall clock and hands the round over (`done`) while its tail still plays; a press buys at once
 * (a second lands everything; a held key is one press). Built by `chest/Chest.ts`, which has the shop and the prize.
 */

import Phaser from 'phaser';

import { lightFx } from '../../../../systems/lightFx';
import { saveManager } from '../../../../systems/SaveManager';
import { COLOUR, COLOUR_HEX } from '../../../../utils/colour';
import { setDebugHook } from '../../../../utils/debugHook';
import { view } from '../../../../utils/view';
import type { ExtrasHost } from '../../CarnivalExtras';
import { chestEvent } from '../../chest/chestFunnel';
import { placeIndex } from '../../chest/chestRules';
import { fetchPrizeArt } from '../../prize/prizeArt';
import type { LauncherPrize } from '../../prize/LauncherPrize';
import { hoardSeam } from '../../progress/hoard/hoardSeam';
import { sweepField } from '../../sceneParts';
import { bankGold } from '../../shop/bank';
import { reducedMotion } from '../../unlock/CatchFx';
import { winHost } from '../../win/winHost';
import { goalLauncher } from '../../shop/prizePrice';
import { liteFor, type RewardMode } from '../rewardRules';
import { rewardSeam, type BigWinHost } from '../rewardSeam';
import { bakeBigWinArt } from './bigwinArt';
import { bigWinLayout } from './bigwinLayout';
import { payBigWin, type BigWinPay } from './bigwinPay';
import {
  BIG_WIN,
  drawnMs,
  pressCounts,
  pressTo,
  winMarks,
  type Deal,
  type Hurry,
  type WinMarks,
} from './bigwinRules';
import { BlowLight } from './BlowLight';
import { CageCollapse } from './CageCollapse';
import { buildPrizeLanes, type PrizeLanes } from './prizeLanes';

/** The world's own pictures go first; then the blaster its villain holds. */
const PREFETCH_MS = 4000;
const HANDS_BELOW_MUZZLE_PX = 70;

interface Run extends PrizeLanes {
  readonly host: BigWinHost;
  readonly done: () => void;
  readonly marks: WinMarks;
  readonly mode: RewardMode;
  readonly pay: BigWinPay;
  readonly cage: CageCollapse;
  readonly deal: Deal;
  readonly light: BlowLight;
  /** This run's hold on the shop's own payment of the villain (it is paid here). */
  readonly swallow: () => boolean;
  readonly shopPays: typeof hoardSeam.fall;
  hurry: Hurry | null;
  handed: boolean;
  /** The counter has its last figure, and is no longer this win's to set. */
  settled: boolean;
  last: number;
}

export class BigWin {
  private _run: Run | null = null;
  /** For the dev checks: what happened and when. */
  private _log: { what: string; clock: number; wall: number }[] = [];
  private _wall0 = 0;
  private readonly _start = (host: BigWinHost, done: () => void): boolean =>
    this._begin(host, done);
  private readonly _frame = (_t: number, dt: number): void => this._step(dt);
  private _pressedAt = -Infinity;
  private readonly _press = (e: { repeat?: boolean }): void => void (e.repeat || this._hurry());

  constructor(
    private readonly _h: ExtrasHost,
    private readonly _prize: LauncherPrize,
  ) {
    const scene = _h.scene;
    rewardSeam.bigWin = this._start;
    // After the scene's own update, so the cage's creature it draws is already the one hidden here.
    scene.events.on(Phaser.Scenes.Events.POST_UPDATE, this._frame);
    scene.input.on('pointerdown', this._press);
    scene.input.keyboard?.on('keydown-SPACE', this._press);
    scene.input.keyboard?.on('keydown-ENTER', this._press);
    scene.time.delayedCall(PREFETCH_MS, () => this._fetch());
    setDebugHook('__bigWinDebug', { state: () => this.debug, log: () => this._log });
  }

  /** For the dev checks. */
  get debug(): Record<string, unknown> | null {
    const r = this._run;
    if (!r) return null;
    return {
      clock: Math.round(r.host.win.clock.ms),
      first: r.host.win.first,
      hurriedAt: r.hurry?.at ?? null,
      handed: r.handed,
      blaster: r.pay.blaster,
      deal: r.deal,
      offer: r.pay.offer,
      price: r.pay.price,
      total: r.gold.total,
      bank: [r.pay.start, r.pay.end, r.pay.left],
      mode: r.mode,
    };
  }

  /** The blaster this world's villain holds is fetched behind the play. */
  private _fetch(): void {
    const owned = saveManager.load().unlockedGuns;
    const id = goalLauncher(owned);
    if (id) fetchPrizeArt(this._h.scene, [id]);
  }

  private _note(what: string): void {
    const clock = Math.round(this._run?.host.win.clock.ms ?? 0);
    this._log.push({ what, clock, wall: Math.round(performance.now() - this._wall0) });
  }

  private _begin(host: BigWinHost, done: () => void): boolean {
    if (this._run) return false;
    const { pieces: p } = host;
    const { scene } = this._h;
    [this._wall0, this._log, this._pressedAt] = [performance.now(), [], -Infinity];
    const mode = liteFor(scene.game.loop.actualFps, lightFx(), reducedMotion());
    // The other creatures leave, the water stops, and any word on the wall goes: this has the stage.
    sweepField(p.field(), p.fire());
    p.hud().shout('', COLOUR_HEX.cloud, 1);
    p.hand()?.dismiss();
    winHost(scene).quietHand();
    winHost(scene).quietLure();
    bakeBigWinArt(scene);
    const pay = payBigWin(p, host.win.placeId);
    const deal: Deal = pay.blaster ? 'buy' : pay.offer ? 'save' : 'none';
    const marks = winMarks(host.win.first, deal);
    const swallow = (): boolean => true;
    const shopPays = hoardSeam.fall;
    hoardSeam.fall = swallow;
    const v = host.villain;
    const l = bigWinLayout(view, winHost(scene).rigTop());
    const cage = new CageCollapse(
      scene,
      p.arc(),
      l.cage,
      { x: view.left + 80, y: view.top + 200 },
      mode,
    );
    this._run = {
      host,
      done,
      marks,
      mode,
      pay,
      cage,
      deal,
      ...buildPrizeLanes(scene, p.fx(), {
        host,
        pay,
        deal,
        marks,
        mode,
        layout: l,
        cage: cage.at,
        hands: () => this._hands(p),
      }),
      light: new BlowLight(scene, v),
      swallow,
      shopPays,
      hurry: null,
      handed: false,
      settled: false,
      last: -1,
    };
    chestEvent(placeIndex(host.win.placeId) + 1, 'start');
    this._note('blow');
    return true;
  }

  private _hands(p: BigWinHost['pieces']): { x: number; y: number } {
    const m = this._h.fire.host.muzzle();
    return p.rig()?.hands() ?? { x: m.x, y: m.y + HANDS_BELOW_MUZZLE_PX };
  }

  /** A press presses BUY (or, the money already going, lands everything) and brings the wheel in; the last throw's own press does nothing. */
  private _hurry(): void {
    const r = this._run;
    if (!r || r.handed) return;
    const at = r.host.win.clock.ms;
    const t = drawnMs(at, r.hurry);
    const since = at - this._pressedAt;
    this._pressedAt = at;
    const to = pressCounts(t, since, r.marks) ? pressTo(t, r.marks, r.deal) : null;
    if (to === null) return;
    r.hurry = { at, to };
    this._note(r.deal === 'buy' && to === r.marks.spendMs ? 'BUY pressed' : 'hurried');
  }

  private _step(dtMs: number): void {
    const r = this._run;
    if (!r) return;
    const clock = r.host.win.clock.tick();
    const t = drawnMs(clock, r.hurry);
    const alpha = Math.min(1, Math.max(0, (r.marks.endMs - t) / BIG_WIN.fadeMs));
    r.light.update(t);
    if (r.cage.update(t)) this._burst(r);
    winHost(this._h.scene).stageSinger()?.setVisible(false);
    if (r.friend.update(t, alpha)) {
      rewardSeam.sound?.landing(2);
      this._note('friend in the pip');
    }
    if (r.blaster?.update(t, alpha)) this._equip(r.blaster.id);
    const bank = r.gold.update(t, dtMs, alpha);
    r.spend?.update(t, bank);
    this._count(r, bank, t);
    const past = (ms: number): boolean => r.last < ms && t >= ms;
    if (past(BIG_WIN.friendOutMs)) this._note('friend out');
    if (r.spend && past(r.spend.litMs)) this._note('can afford it');
    if (past(r.marks.spendMs)) this._note('money drains');
    if (past(r.marks.drainedMs)) this._note('money drained');
    r.last = t;
    if (!r.handed && (clock >= r.marks.doneMs || (r.hurry && t >= r.marks.landMs))) {
      r.handed = true;
      this._note('handed to the wheel');
      r.done();
    }
    if (t >= r.marks.endMs) this._clear();
  }

  /** He bursts into gold, and the cage leaves its corner for the middle of the stage. */
  private _burst(r: Run): void {
    r.host.pieces.hud().boss('', -1); // his bar goes with him: the gold's number stands there
    const v = r.host.villain;
    const fx = r.host.pieces.fx();
    fx.coins(v.x, v.y, r.mode.lite ? 4 : 12, r.gold.total);
    fx.splash(v.x, v.y, 14, 1.5, COLOUR.sunnyGold);
    if (r.mode.confetti) fx.confetti(v.x, v.y, 18);
    this._note('burst, cage on its way');
  }

  /** The blaster is in her hands: what she throws from here on. */
  private _equip(id: string): void {
    this._prize.equip(id);
    this._prize.won.push(id);
    this._prize.onLanded?.(id);
    this._h.pieces.rig()?.kick();
    rewardSeam.sound?.landing(3);
    if (this._run) chestEvent(placeIndex(this._run.host.win.placeId) + 1, 'complete');
    this._note('blaster in her hands');
  }

  /** The counter is the big number: up with the gold, down with the spending, and then left alone. */
  private _count(r: Run, bank: number, t: number): void {
    if (r.last < r.marks.stampMs && t >= r.marks.stampMs) {
      rewardSeam.sound?.landing(1);
      this._note('gold stamped');
    }
    if (r.settled) return;
    this._h.pieces.state.gold = bank;
    const last = r.deal === 'buy' ? r.marks.drainedMs : r.marks.stampMs;
    if (t >= last) this._settle(r);
  }

  /** The counter has what the save has. */
  private _settle(r: Run): void {
    if (r.settled) return;
    r.settled = true;
    this._h.pieces.state.gold = r.pay.left;
  }

  private _clear(): void {
    const r = this._run;
    if (!r) return;
    this._note('over');
    this._run = null;
    if (hoardSeam.fall === r.swallow) hoardSeam.fall = r.shopPays;
    for (const o of [r.cage, r.friend, r.blaster, r.spend, r.gold, r.light]) o?.destroy();
  }

  destroy(): void {
    if (this._run) {
      this._settle(this._run);
      bankGold(this._run.pay.left);
    }
    this._clear();
    const scene = this._h.scene;
    if (rewardSeam.bigWin === this._start) rewardSeam.bigWin = null;
    scene.events.off(Phaser.Scenes.Events.POST_UPDATE, this._frame);
    scene.input.off('pointerdown', this._press);
    scene.input.keyboard?.off('keydown-SPACE', this._press);
    scene.input.keyboard?.off('keydown-ENTER', this._press);
  }
}
