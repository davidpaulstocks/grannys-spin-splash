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
import { GUN_DEFS } from '../../../entities/gun/gun.data';
import { prizeWon } from '../../../systems/funnelVerb';
import { saveManager } from '../../../systems/SaveManager';
import { rarityColour } from '../../../ui/gunRarity';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import type { ExtrasHost, ExtrasView } from '../CarnivalExtras';
import { launcherStepsAsideForBoss } from '../hud/hudLayout';
import { activeJeopardy } from '../jeopardy/jeopardyRuntime';
import type { LauncherPrize } from '../prize/LauncherPrize';
import {
  NO_PRIZES,
  nextLauncherId,
  prizesOwed,
  withPrize,
  type PrizeCount,
} from '../prize/prizeRules';
import { bankGold } from './bank';
import { PADLOCK_COINS } from './launcherEconomy.data';
import { LADDER, launcherPower, padlockGold, priceOf, rarityRank } from './launcherEconomy';
import { NextLauncherBar } from './NextLauncherBar';
import { BUY } from './shop.data';
import { barShare, buyDue } from './shopRules';

/** Each rarity rank makes a hit this much bigger to see (`CarnivalHits`). */
const PUNCH_PER_RANK = 0.06;

export class LauncherShop {
  private readonly _bar: NextLauncherBar;
  /** The padlocks that have paid their burst, this round. */
  private _paid: PrizeCount = NO_PRIZES;
  private _fullAt = -1;
  private _lastGold = -1;
  private _lastGain = Number.NEGATIVE_INFINITY;
  private _savedAt = Number.NEGATIVE_INFINITY;
  private readonly _onHide = (): void => {
    if (document.hidden) bankGold(this._h.pieces.state.gold);
  };

  constructor(
    private readonly _h: ExtrasHost,
    private readonly _prize: LauncherPrize,
  ) {
    this._bar = new NextLauncherBar(_h.scene);
    const fx = _h.fx;
    fx.coinHome = () => this._bar.coinPoint();
    const arrive = fx.onCoinArrive;
    fx.onCoinArrive = () => {
      arrive?.();
      this._bar.pop();
    };
    _prize.onLanded = (id) => this._feel(id);
    this._feel(_h.pieces.gunId());
    document.addEventListener('visibilitychange', this._onHide);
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
    const next = nextLauncherId(saveManager.load().unlockedGuns, LADDER);
    this._bursts(next);
    const price = next ? priceOf(next, view.portrait) : 0;
    const aside = this._aside();
    this._bar.show(next, next ? barShare(s.gold, price) : 0, dtMs, aside);
    const full = next !== null && s.gold >= price;
    if (!full) this._fullAt = -1;
    else if (this._fullAt < 0) this._fullAt = now;
    const busy = this._busy(v) || aside;
    if (
      next &&
      buyDue({ full, busy, sinceFullMs: now - this._fullAt, sinceSplashMs: now - this._lastGain })
    )
      this._buy(next, price);
    if (now - this._savedAt >= BUY.saveEveryMs) {
      this._savedAt = now;
      bankGold(s.gold);
    }
  }

  /** Upright, the boss's bar takes the launcher's place beside the cage: the launcher steps aside while he is out. */
  private _aside(): boolean {
    const boss = this._h.pieces.boss();
    return (
      launcherStepsAsideForBoss(view) &&
      boss !== null &&
      (boss.state === 'intro' || boss.state === 'fight')
    );
  }

  /** Something has the stage: the villain's warning or entrance, the cage's climax, a show, a knock-out, the end of a world, a hit-stop. */
  private _busy(v: ExtrasView): boolean {
    const p = this._h.pieces;
    const s = p.state;
    const boss = p.boss();
    return (
      v.mode !== 'play' ||
      !s.live ||
      s.coldOpenHolds ||
      s.freezeMs > 0 ||
      v.bursting ||
      v.finished ||
      (p.cage()?.active ?? false) ||
      this._prize.showing ||
      (v.bossUp && !boss) ||
      (boss !== null && boss.state !== 'fight') ||
      (activeJeopardy()?.ko.active ?? false)
    );
  }

  /** Every padlock that has broken since the last frame bursts into gold toward the next launcher. */
  private _bursts(next: string | null): void {
    const p = this._h.pieces;
    const arc = p.arc();
    if (!arc) return;
    const was = this._paid.round === p.state.round ? this._paid.paid : 0;
    const { owed, count } = prizesOwed(this._paid, p.state.round, arc.broken);
    this._paid = count;
    for (let i = 0; i < owed; i++) {
      const at = arc.lockPoint(was + i);
      const gold = padlockGold(next, view.portrait);
      if (gold <= 0) continue;
      p.state.gold += gold;
      p.state.roundGold += gold;
      const fx = p.fx();
      fx.coins(at.x, at.y, PADLOCK_COINS);
      fx.ring(at.x, at.y, 2.4, COLOUR.sunnyGold);
      fx.confetti(at.x, at.y, 16);
    }
  }

  /** The purchase: the gold goes, the launcher is owned and in hand in the save, and its show starts. */
  private _buy(id: string, price: number): void {
    const p = this._h.pieces;
    const s = p.state;
    s.gold = Math.max(0, s.gold - price);
    this._lastGold = s.gold;
    this._fullAt = -1;
    const before = saveManager.load();
    // She always holds the best launcher she owns: one bought below the one in her hands (an older
    // save with a gap in its ladder) is owned, not put in her hands.
    const upgrade = LADDER.indexOf(id) > LADDER.indexOf(before.selectedGunId);
    const after = withPrize(before, id);
    const held = upgrade ? after : { ...after, selectedGunId: before.selectedGunId };
    saveManager.save({ ...held, carnivalGold: Math.floor(s.gold) });
    this._savedAt = p.scene.time.now;
    prizeWon();
    console.info(`[shop] bought ${id} for ${price}`);
    const gun = GUN_DEFS.find((g) => g.id === id);
    const colour = gun ? rarityColour(gun.rarity) : COLOUR.sunnyGold;
    const pic = this._bar.picturePoint();
    p.fx().coinsFromCounter(pic.x, pic.y, BUY.pourCoins);
    audioOrchestra.accent('golden');
    this._bar.spend();
    if (!upgrade) return;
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
  }

  destroy(): void {
    bankGold(this._h.pieces.state.gold);
    document.removeEventListener('visibilitychange', this._onHide);
    if (this._h.fx.coinHome) this._h.fx.coinHome = null;
    this._bar.destroy();
  }
}
