/**
 * The launcher shop (the owner, 2026-12-23: kids grind gold to unlock the next weapon; `prize`, on for
 * the Carnival). The gold is kept between plays; every coin flies into the bar of the next launcher up
 * the ladder (`NextLauncherBar`); a padlock that breaks bursts into gold toward it; and a full bar is
 * spent at the next quiet moment (never while something has the stage): the coins pour out of the
 * counter into its picture, it bursts out over rays of its rarity's colour and flies into Granny's
 * hands (`prize/LauncherPrize`), for keeps, and the bar turns to the next one. One purchase at a time.
 * Prices are `launcherEconomy.ts`'s. No words.
 */

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { prizeWon } from '../../../systems/funnelVerb';
import { saveManager } from '../../../systems/SaveManager';
import { rarityColour } from '../../../ui/gunRarity';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import type { ExtrasHost, ExtrasView } from '../CarnivalExtras';
import { collectionLayout } from '../hud/hudLayout';
import type { PurseLink } from '../purse/purseLink';
import { worldNumber } from '../jeopardy/jeopardyRules';
import { padlocksOn, rewardOn } from '../reward/rewardSwitch';
import { bigWinPlayed } from '../reward/rewardSeam';
import { winHeld } from '../reward/winPlay';
import type { LauncherPrize } from '../prize/LauncherPrize';
import { NO_PRIZES, prizesOwed, type PrizeCount } from '../prize/prizeRules';
import { commitPurchase, shopNextLauncher } from './shopNext';
import { bankGold } from './bank';
import { bossAside, locksGold, shopBusy } from './shopReward';
import '../launchers/held/worldPrize'; // the blaster the villain holds
import { PADLOCK_COINS, VILLAIN_COINS } from './launcherEconomy.data';
import {
  LADDER,
  coinMultiplierOf,
  launcherPower,
  padlockGold,
  priceOf,
  rarityRank,
  villainBurst,
  villainGold,
  type BurstAsk,
} from './launcherEconomy';
import { buyGapMs, handoverOpens, isHandover } from './handover';
import { NextLauncherBar } from './NextLauncherBar';
import { BarTicker } from './BarTicker';
import { LineUpPip, PIP_IN_PLAY } from '../lineup/LineUpPip';
import { openLineUp } from '../lineup/openLineUp';
import { BUY } from './shop.data';
import { barShare, buyDue } from './shopRules';
import { launcherDef } from '../launchers/launcherDefs';
import { unlockOn } from '../../../systems/btFactors';
import { ReadyGate, type Opening } from '../unlock/ReadyGate';
import { hoardSeam } from '../progress/hoard/hoardSeam';
import { payoutSeam } from '../payout/payoutSeam';
import { affordSession } from './afford/affordSession';
import { offerPick } from '../pick/offerPick';
import { chestBarShare, chestHoldsAt } from '../chest/chestBar';

const PUNCH_PER_RANK = 0.06; // each rarity rank makes a hit this much bigger to see (`CarnivalHits`)

export class LauncherShop {
  private readonly _bar: NextLauncherBar;
  /** The way into the Line-Up: the badge of the launcher in her hands, beside the pause button. */
  private readonly _pip: LineUpPip;
  /** The padlocks that have paid their burst, this round. */
  private _paid: PrizeCount = NO_PRIZES;
  private _fullAt = -1;
  private _villainPaid = -1;
  private _lastGold = -1;
  private _lastGain = Number.NEGATIVE_INFINITY;
  private _savedAt = Number.NEGATIVE_INFINITY;
  private readonly _ticker = new BarTicker(); // each gain lands in the bar with its first coin
  /** With the unlock moment on: READY, opened by the player's next shot (`unlock/ReadyGate.ts`). */
  readonly gate: ReadyGate | null = unlockOn() ? new ReadyGate() : null;
  /** With the gate: the unlock moment shows the purchase (none set: the prize shows it at once). */
  onUnlock: ((id: string, open: Opening) => void) | null = null;
  /** The purse (`purse/ShopPurse.ts`): the bar follows its number, and it takes a staged purchase's spend. */
  purse: PurseLink | null = null;
  private readonly _onHide = (): void => {
    if (document.hidden) this._bank(Infinity);
  };

  constructor(
    private readonly _h: ExtrasHost,
    private readonly _prize: LauncherPrize,
  ) {
    this._bar = new NextLauncherBar(_h.scene);
    this._pip = new LineUpPip(
      _h.scene,
      (from) =>
        void openLineUp(_h.scene, _h.pieces.state.gold, from, (id) => {
          _prize.equip(id);
          this._feel(id);
        }),
      // A quick tap on the pip is an ordinary throw at it, as anywhere else on the wall.
      (p) => {
        _h.fire.aimAt(p.worldX, p.worldY, p.wasTouch);
        _h.fire.fireNow(_h.scene.time.now);
        _h.scene.input.emit('ctlrelease');
      },
      () => _h.pieces.gunId(),
    );
    const fx = _h.fx;
    fx.coinHome = () => this._bar.coinPoint();
    const arrive = fx.onCoinArrive;
    fx.onCoinArrive = () => {
      arrive?.();
      this._bar.pop();
      if (this._ticker.arrive() > 0) this._bar.tick();
    };
    _prize.onLanded = (id) => this._feel(id);
    this._feel(_h.pieces.gunId());
    document.addEventListener('visibilitychange', this._onHide);
  }

  /** The way into the Line-Up (the old launcher flies into it), and whether the bar has stepped aside. */
  get pip(): LineUpPip {
    return this._pip;
  }

  get steppedAside(): boolean {
    return bossAside(this._h.pieces);
  }

  /** Where the next launcher's picture is (a purchase bursts out of it). */
  get picture(): { x: number; y: number } {
    return this._bar.picturePoint();
  }

  /** One frame: the bar, the padlocks' bursts, the purchase when it is due, the gold kept. */
  update(dtMs: number, v: ExtrasView): void {
    const p = this._h.pieces;
    const s = p.state;
    const now = p.scene.time.now;
    if (s.gold > this._lastGold) this._lastGain = now;
    this._lastGold = s.gold;
    const owned = saveManager.load().unlockedGuns;
    const next = shopNextLauncher(owned, LADDER);
    this._bursts(next);
    this._villain(next);
    if (rewardOn()) return this._keep(dtMs, now, v);
    const price = next ? priceOf(next, view.portrait) : 0;
    const aside = bossAside(this._h.pieces);
    const t = this._ticker.step(s.gold, now);
    if (t.released > 0) this._bar.tick();
    const fill = next ? chestBarShare(p, barShare(t.shown, price), next, price) : 0; // by stage in a chest place
    const share = next ? chestBarShare(p, barShare(s.gold, price), next, price) : 0;
    this._bar.busy = shopBusy(p, v, this._prize.showing) || aside;
    this._bar.nextIn = this.purse?.nextIn() ?? 1;
    const drawn = next && this.purse ? this.purse.barShare(fill, price) : fill;
    this._bar.show(next, drawn, dtMs, aside, share);
    this._pip.update(
      collectionLayout(view),
      PIP_IN_PLAY && !aside && !shopBusy(p, v, this._prize.showing),
    );
    const full = next !== null && s.gold >= price && !chestHoldsAt(p.placeId, next); // the chest hands it over
    if (!full) this._fullAt = -1;
    else if (this._fullAt < 0) this._fullAt = now;
    const busy = shopBusy(p, v, this._prize.showing) || aside;
    const sinceBuyMs = affordSession.frame(dtMs, next, full);
    const emptyWall = !p.boss() && !p.field().list.some((t) => t.alive);
    // Launchers 2 to 6 are handed over: no card, their own gap (`handover.ts`); later ones as before.
    const auto =
      handoverOpens(next, full, sinceBuyMs, !!p.boss()) ?? affordSession.auto(!!this.gate?.hold);
    const open = this.gate?.step({ next, share, full, busy, now, sinceBuyMs, emptyWall, auto });
    if (next && open) offerPick(this._h, next, (id) => this._buy(id, price, open));
    else if (
      next &&
      !this.gate &&
      auto &&
      buyDue({
        full,
        busy,
        sinceFullMs: now - this._fullAt,
        sinceSplashMs: now - this._lastGain,
        sinceBuyMs,
        minGapMs: buyGapMs(next),
      })
    )
      offerPick(this._h, next, (id) => this._buy(id, price));
    this._bank(now);
  }

  /** The gold is kept as it grows (a Big Win has banked its whole sum: the climbing counter is not it). */
  private _bank(now: number): void {
    if (now - this._savedAt < BUY.saveEveryMs || (winHeld() && bigWinPlayed())) return;
    if (now < Infinity) this._savedAt = now;
    bankGold(this._h.pieces.state.gold);
  }

  /** One blaster a world, the villain's: no bar, no card and no sale in play, only the bank and the way into the Line-Up. */
  private _keep(dtMs: number, now: number, v: ExtrasView): void {
    const p = this._h.pieces;
    const aside = bossAside(this._h.pieces);
    affordSession.frame(dtMs, null, false);
    this._bar.show(null, 0, dtMs, aside, 0);
    const up = PIP_IN_PLAY && !aside && !shopBusy(p, v, this._prize.showing);
    this._pip.update(collectionLayout(view), up);
    this._bank(now);
  }

  /** Every padlock that has broken since the last frame bursts into gold toward the next launcher. */
  private _bursts(next: string | null): void {
    const p = this._h.pieces;
    const arc = p.arc();
    if (!arc || !padlocksOn()) return;
    const was = this._paid.round === p.state.round ? this._paid.paid : 0;
    const { owed, count } = prizesOwed(this._paid, p.state.round, arc.broken);
    this._paid = count;
    for (let i = 0; i < owed; i++) {
      const at = arc.lockPoint(was + i);
      const gold = padlockGold({ ...this._ask(next), ownShots: p.state.ownShots, lock: was + i });
      this._pay(gold, at, PADLOCK_COINS);
      payoutSeam.padlock?.(gold, at);
    }
  }

  /** What a burst toward `next` reads now (a hand-over keeps its gap from the last purchase). */
  private _ask(next: string | null): BurstAsk {
    const s = this._h.pieces.state;
    const world = worldNumber(this._h.pieces.placeId) - 1;
    const sinceBuyMs = affordSession.sinceBuy();
    return { next, gold: s.gold, world, portrait: view.portrait, mul: s.coinMul, sinceBuyMs };
  }

  /** A villain beaten bursts into gold toward the next launcher, once a round. */
  private _villain(next: string | null): void {
    const p = this._h.pieces;
    const boss = p.boss();
    if (!boss?.beaten || this._villainPaid === p.state.round) return;
    this._villainPaid = p.state.round;
    const ask = this._ask(next);
    const locks = padlocksOn() ? 0 : locksGold(ask, p.state.ownShots);
    const gold =
      (rewardOn() ? villainGold(next, view.portrait, ask.mul) : villainBurst(ask)) + locks;
    if (!hoardSeam.fall?.(boss.target.m, gold)) this._pay(gold, boss.target.m, VILLAIN_COINS);
  }

  /** `gold` added to the bank in a burst of coins from `at`. */
  private _pay(gold: number, at: { readonly x: number; readonly y: number }, coins: number): void {
    if (gold <= 0) return;
    const p = this._h.pieces;
    p.state.gold += gold;
    p.state.roundGold += gold;
    this.gate?.burst(p.scene.time.now);
    const fx = p.fx();
    fx.coins(at.x, at.y, coins, gold);
    fx.ring(at.x, at.y, 2.4, COLOUR.sunnyGold);
    fx.confetti(at.x, at.y, 16);
  }

  /** The purchase: the gold goes, the launcher is owned and in hand in the save (one write), and its show starts. */
  private _buy(id: string, price: number, open?: Opening): void {
    const p = this._h.pieces;
    const s = p.state;
    // Never charged for one owned already: gold, owned and in her hands are written together or not at all.
    const done = commitPurchase(saveManager.load(), id, price, s.gold);
    if (!done) return void console.warn(`[shop] not bought ${id} (owned, or short of ${price})`);
    s.gold = done.gold;
    this._lastGold = s.gold;
    this._fullAt = -1;
    affordSession.bought(open?.by === 'tap');
    saveManager.save(done.save);
    this._savedAt = p.scene.time.now;
    prizeWon();
    console.info(`[shop] bought ${id} for ${price}${isHandover(id) ? ' (handover)' : ''}`);
    const gun = launcherDef(id);
    const colour = gun ? rarityColour(gun.rarity) : COLOUR.sunnyGold;
    const pic = this._bar.picturePoint();
    // With the unlock moment its own chime replaces the pour and both accents (the old ones until its chunk is in).
    if (!open || !this.onUnlock) p.fx().coinsFromCounter(pic.x, pic.y, BUY.pourCoins);
    if (!open || !this.onUnlock) audioOrchestra.accent('golden');
    if (!this.purse?.bought(id, price, !!open && !!this.onUnlock)) this._bar.spend();
    if (open && this.onUnlock) return this.onUnlock(id, open);
    if (open) return this._prize.present(id, open.at ?? pic, colour, rarityRank(id));
    p.scene.time.delayedCall(BUY.burstAtMs, () => {
      if (!p.scene.sys.isActive()) return;
      this._prize.present(id, pic, colour, rarityRank(id));
      audioOrchestra.accent('powerup');
    });
  }

  /** The launcher in her hands: its weight in the hits' sound and how big a hit looks. */
  private _feel(id: string): void {
    const p = this._h.pieces;
    p.audio.setLauncherPower(launcherPower(id));
    p.state.punch = 1 + PUNCH_PER_RANK * rarityRank(id);
    p.state.coinMul = coinMultiplierOf(id);
  }

  destroy(): void {
    bankGold(this._h.pieces.state.gold);
    document.removeEventListener('visibilitychange', this._onHide);
    if (this._h.fx.coinHome) this._h.fx.coinHome = null;
    this._bar.destroy();
    this._pip.destroy();
  }
}
