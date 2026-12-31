/**
 * The Big Win (docs/WIN_AND_WHEEL_PLAN_2026-12-31.md, section 4): everything a world is won with, on the
 * killing blow. The villain cracks with light and bursts into gold; in the same frame a bolt of light
 * brings the cage down in its corner and the friend leaps out; the blaster he held spins in the air and
 * drops into Granny's hands; the gold counts up and stamps; the friend flies to the band. Nothing is
 * pressed for. It runs on the sequence's wall clock, hands the round over (`done`) while its tail still
 * plays, and a press lands every prize at once. Built by `chest/Chest.ts`, which has the shop and the prize.
 */

import Phaser from 'phaser';

import { lifeFreed } from '../../../../r3d/look/life/lifeBus';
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
import { LADDER } from '../../shop/launcherEconomy';
import { shopNextLauncher } from '../../shop/shopNext';
import { reducedMotion } from '../../unlock/CatchFx';
import { winHost } from '../../win/winHost';
import { liteFor, pressAct, type RewardMode } from '../rewardRules';
import { rewardSeam, worldPrize, type BigWinHost } from '../rewardSeam';
import { bakeBigWinArt } from './bigwinArt';
import { bigWinLayout } from './bigwinLayout';
import { BlasterLane, FriendLane } from './BigWinLanes';
import { payBigWin, type BigWinPay } from './bigwinPay';
import { BIG_WIN, blasterWon, drawnMs, winMarks, type WinMarks } from './bigwinRules';
import { BlowLight } from './BlowLight';
import { CageCollapse } from './CageCollapse';
import { GoldLane } from './GoldLane';

/** The world's own pictures go first; then the blaster its villain holds. */
const PREFETCH_MS = 4000;
const HANDS_BELOW_MUZZLE_PX = 70;

interface Run {
  readonly host: BigWinHost;
  readonly done: () => void;
  readonly marks: WinMarks;
  readonly mode: RewardMode;
  readonly pay: BigWinPay;
  readonly cage: CageCollapse;
  readonly friend: FriendLane;
  readonly blaster: BlasterLane | null;
  readonly gold: GoldLane;
  readonly light: BlowLight;
  /** This run's hold on the shop's own payment of the villain (it is paid here). */
  readonly swallow: () => boolean;
  readonly shopPays: typeof hoardSeam.fall;
  hurriedAt: number | null;
  handed: boolean;
  paid: number;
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
  private readonly _press = (): void => this._hurry();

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
      hurriedAt: r.hurriedAt,
      handed: r.handed,
      blaster: r.pay.blaster,
      total: r.gold.total,
      bank: [r.pay.start, r.pay.end],
      mode: r.mode,
    };
  }

  /** The blaster this world's villain holds is fetched behind the play. */
  private _fetch(): void {
    const owned = saveManager.load().unlockedGuns;
    const id = blasterWon(worldPrize(), owned, shopNextLauncher(owned, LADDER));
    if (id) fetchPrizeArt(this._h.scene, [id]);
  }

  private _note(what: string): void {
    const clock = Math.round(this._run?.host.win.clock.ms ?? 0);
    this._log.push({ what, clock, wall: Math.round(performance.now() - this._wall0) });
  }

  private _begin(host: BigWinHost, done: () => void): boolean {
    if (this._run) return false;
    const p = host.pieces;
    const scene = this._h.scene;
    this._wall0 = performance.now();
    this._log = [];
    const mode = liteFor(scene.game.loop.actualFps, lightFx(), reducedMotion());
    const marks = winMarks(host.win.first);
    // The other creatures leave, the water stops, and any word on the wall goes: this has the stage.
    sweepField(p.field(), p.fire());
    p.hud().shout('', COLOUR_HEX.cloud, 1);
    p.hand()?.dismiss();
    winHost(scene).quietHand();
    winHost(scene).quietLure();
    bakeBigWinArt(scene);
    const pay = payBigWin(p, host.win.placeId);
    const swallow = (): boolean => true;
    const shopPays = hoardSeam.fall;
    hoardSeam.fall = swallow;
    const v = host.villain;
    const l = bigWinLayout(view, winHost(scene).rigTop());
    const fx = p.fx();
    const cage = new CageCollapse(
      scene,
      p.arc(),
      v,
      { x: view.left + 80, y: view.top + 200 },
      mode.lite,
    );
    const at = { x: v.x, y: v.y, h: Math.min(v.size, 260) };
    if (pay.blaster) fetchPrizeArt(scene, [pay.blaster]);
    this._run = {
      host,
      done,
      marks,
      mode,
      pay,
      cage,
      friend: new FriendLane(scene, fx, host.win.placeId, l, cage.at, host.win.first, pay),
      blaster: pay.blaster
        ? new BlasterLane(
            scene,
            fx,
            pay.blaster,
            l,
            at,
            () => this._hands(p),
            () => winHost(scene).rigTop(),
          )
        : null,
      gold: new GoldLane(scene, fx, l, pay.plan, pay.extra, v, marks.stampMs, mode.lite),
      light: new BlowLight(scene, v, mode.reduced),
      swallow,
      shopPays,
      hurriedAt: null,
      handed: false,
      paid: 0,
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

  /** A press lands every prize at once and brings the wheel in; the last throw's own press does nothing. */
  private _hurry(): void {
    const r = this._run;
    if (!r || r.handed || r.hurriedAt !== null) return;
    const at = r.host.win.clock.ms;
    if (pressAct('win', at) !== 'hurryWin') return;
    r.hurriedAt = at;
    this._note('hurried');
  }

  private _step(dtMs: number): void {
    const r = this._run;
    if (!r) return;
    const clock = r.host.win.clock.tick();
    const t = drawnMs(clock, r.hurriedAt, r.marks);
    const alpha = Math.min(1, Math.max(0, (r.marks.endMs - t) / BIG_WIN.fadeMs));
    r.light.update(t);
    if (r.cage.update(t)) this._burst(r);
    winHost(this._h.scene).stageSinger()?.setVisible(false);
    if (r.friend.update(t, alpha)) {
      rewardSeam.sound?.landing(2);
      this._note('friend in the pip');
    }
    if (r.blaster?.update(t, alpha)) this._equip(r.blaster.id);
    this._count(r, r.gold.update(t, dtMs, alpha), t);
    if (r.last < BIG_WIN.friendOutMs && t >= BIG_WIN.friendOutMs) this._note('friend out');
    r.last = t;
    if (!r.handed && (clock >= r.marks.doneMs || r.hurriedAt !== null)) {
      r.handed = true;
      this._note('handed to the wheel');
      r.done();
    }
    if (t >= r.marks.endMs) this._clear();
  }

  /** He bursts into gold and the cage is down, in one frame. */
  private _burst(r: Run): void {
    r.host.pieces.hud().boss('', -1); // his bar goes with him: the gold's number stands there
    const v = r.host.villain;
    const fx = r.host.pieces.fx();
    fx.coins(v.x, v.y, r.mode.lite ? 4 : 12, r.gold.total);
    fx.splash(v.x, v.y, 14, 1.5, COLOUR.sunnyGold);
    if (r.mode.confetti) fx.confetti(v.x, v.y, 18);
    if (r.mode.jolts) fx.kick(true);
    fx.ring(r.cage.at.x, r.cage.at.y, 2.4, COLOUR.sunnyGold);
    lifeFreed(r.cage.at.x, r.cage.at.y);
    this._note('burst, cage down');
  }

  /** The blaster is in her hands: what she throws from here on. */
  private _equip(id: string): void {
    this._prize.equip(id);
    this._prize.won.push(id);
    this._prize.onLanded?.(id);
    this._h.pieces.rig()?.kick();
    rewardSeam.sound?.landing(1);
    if (this._run) chestEvent(placeIndex(this._run.host.win.placeId) + 1, 'complete');
    this._note('blaster in her hands');
  }

  /** The counter climbs as the number does; at the stamp the whole of it is in. */
  private _count(r: Run, shown: number, t: number): void {
    const all = r.pay.end - r.pay.start;
    const stamped = t >= r.marks.stampMs;
    const due = stamped || r.gold.total <= 0 ? all : Math.floor((all * shown) / r.gold.total);
    this._pay(r, due);
    if (!stamped || r.last >= r.marks.stampMs) return;
    bankGold(this._h.pieces.state.gold);
    rewardSeam.sound?.landing(3);
    this._note('gold stamped');
  }

  /** The counter has been given `due` in all. */
  private _pay(r: Run, due: number): void {
    if (due <= r.paid) return;
    this._h.pieces.state.gold += due - r.paid;
    r.paid = due;
  }

  private _clear(): void {
    const r = this._run;
    if (!r) return;
    this._note('over');
    this._run = null;
    if (hoardSeam.fall === r.swallow) hoardSeam.fall = r.shopPays;
    for (const o of [r.cage, r.friend, r.blaster, r.gold, r.light]) o?.destroy();
  }

  destroy(): void {
    const r = this._run;
    if (r) {
      this._pay(r, r.pay.end - r.pay.start);
      bankGold(this._h.pieces.state.gold);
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
