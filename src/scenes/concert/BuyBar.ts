/**
 * The Concert's buy bar: the wall is the only place to buy, on every device. The ghost seat buys
 * the next musician and the blaster crate, a glowing prize hovering in a free spot of the wall, buys
 * the next blaster (each by water held on it, blasts, or a tap), each disclosed one at a time by
 * `buyBarShown`. After a blaster the crate charges for a while. A purchase pours coins
 * from the bank's counter to the target, then the scene's own purchase runs. State is read a few
 * times a second, not every frame. A slot is kept for the "next one now" chip.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { wallAreaFor } from '../../entities/world/wallBuilder';
import type { WorldDef } from '../../entities/world/world.types';
import type { InputManager } from '../../systems/InputManager';
import { saveManager } from '../../systems/SaveManager';
import { pourCoins } from '../../ui/CoinPour';
import { readDeviceFacts } from '../../ui/touchControls';
import { onViewChange } from '../../utils/view';
import { isPaused, markBlasterBought, pauseShare, sinceBlasterBought } from './blasterPause';
import { BAR_DEPTH, BAR_REFRESH_MS, PURCHASE_LOCK_MS } from './buyBar.data';
import { rigFootprint } from './buyBarLayout';
import { buyOffers, priceOf, shownFor, type BuyKind, type BuyOffers } from './buyOffers';
import type { ConcertBank } from './ConcertBank';
import type { ConcertEconomy } from './concertEconomy.types';
import type { ConcertRun } from './concertFrame';
import { GhostSeat } from './GhostSeat';
import { ghostSlotFor } from './ghostSlot';
import { chipCandidates, chipKey, rewardedOffersOpen } from './gramophoneRules';
import { ItemChip } from './ItemChip';
import { chipPick } from './rewardedPacer';
import { isComplete, padlocksBroken } from './concertState';
import { pacedShown } from './surprise/pacedShown';
import { pacingAllows } from './surprise/pacing';
import { BuyTeaching } from './teach/BuyTeaching';
import { seatIcon, seatPicture } from './seatPicture';
import { crateSearchFor } from './wallBuy/crateLayout';
import { crateSpot } from './wallBuy/crateRules';
import { CrateBuy } from './wallBuy/CrateBuy';
import { GhostBuy } from './wallBuy/GhostBuy';
import type { GhostPort } from './wallBuy/GhostPort';
import { WallBuy } from './wallBuy/WallBuy';
import { usingMouse } from './wallBuy/wallBuyRules';

/** What the bar needs from the scene. */
export interface BuyBarConfig {
  readonly scene: Phaser.Scene;
  readonly world: WorldDef;
  readonly input: InputManager;
  /** Where water and presses meet the ghost seat. */
  readonly ghost: GhostPort;
  /** Where water and presses meet the blaster crate. */
  readonly crate: GhostPort;
  readonly bank: ConcertBank;
  readonly economy: ConcertEconomy;
  readonly run: ConcertRun;
  /** Musicians on stage now. */
  readonly seated: () => number;
  /** Where the coin counter is (a pour leaves from here). */
  readonly counter: () => { x: number; y: number };
  /** Makes the purchase (charges, saves, shows); true when bought. */
  readonly buy: (kind: BuyKind) => boolean;
  /** A climax or a ride is under way: the teaching hand keeps away. */
  readonly blocked?: () => boolean;
}

export class BuyBar {
  private _ghost: GhostSeat;
  private readonly _gb: GhostBuy;
  private readonly _chip: ItemChip;
  private readonly _pictures = new Map<BuyKind, string | null>();
  private _blasterSeen = false;
  private _seenPrice: number | undefined;
  private _busy = false;
  private _forceChip = false;
  private _sinceRefresh = BAR_REFRESH_MS;
  private _offers: BuyOffers | null = null;
  private readonly _wall: WallBuy;
  private readonly _crate: CrateBuy;
  private _crateKey = '';
  private readonly _teach: BuyTeaching;
  private _stopView: () => void;

  constructor(private readonly _c: BuyBarConfig) {
    this._gb = new GhostBuy(_c.scene, _c.ghost, () => this.press('seat'));
    this._ghost = this._newGhost();
    this._wall = new WallBuy(_c.scene);
    this._crate = new CrateBuy(
      _c.scene,
      _c.crate,
      () => this.press('blaster'),
      () => {
        const r = rigFootprint();
        return { x: r.x + r.width / 2, y: r.y + r.height * 0.35 };
      },
    );
    this._teach = new BuyTeaching(_c.scene);
    this._chip = new ItemChip(_c.scene, this._wall.chipRect, _c.input, (kind) =>
      this._chipBought(kind),
    );
    // A window turned or resized: the targets stand in their new places.
    this._stopView = onViewChange(() => this._relayout());
    _c.scene.events.once('shutdown', () => this.destroy());
    this._refresh();
  }

  /** One frame: reads the state a few times a second. */
  update(deltaMs: number): void {
    this._gb.update(deltaMs);
    this._crate.update(deltaMs);
    this._sinceRefresh += deltaMs;
    if (this._sinceRefresh < BAR_REFRESH_MS) return;
    this._sinceRefresh = 0;
    this._refresh();
  }

  /**
   * A press on the crate or on the ghost seat (or the water filling its ring). The purchase is made at
   * once; the target pops and locks for a moment, and the pour of coins is only the flourish after it.
   */
  press(kind: BuyKind): void {
    const offers = this._offers;
    if (this._busy || !offers || (kind === 'seat' && this._ghost.waiting)) return;
    const price = priceOf(offers, kind);
    const have = this._c.bank.coins;
    if (price === null || price === undefined || have < price) return;
    this._busy = true;
    const to = (kind === 'seat' ? this._ghost.point : this._crate.point) ?? this._c.counter();
    const from = this._c.counter();
    if (kind === 'seat') {
      this._ghost.pop();
      this._gb.reset();
    } else this._crate.burst();
    const bought = this._c.buy(kind);
    if (bought) {
      if (kind === 'blaster') markBlasterBought(Date.now());
      this._teach.bought(kind, from, this._ghost.home, this._pictures.get('seat') ?? null);
      pourCoins({
        scene: this._c.scene,
        from,
        to,
        have,
        price,
        setCounter: () => undefined,
        depth: BAR_DEPTH + 1,
        onDone: () => undefined,
      });
    }
    this._c.scene.time.delayedCall(bought ? PURCHASE_LOCK_MS : 0, () => {
      this._busy = false;
      this._refresh();
    });
    this._refresh();
  }

  /** Dev tools: the "next one now" chip shows at once, for the first button that is up, as if half its price were held. */
  forceChip(): void {
    this._forceChip = true;
    this._refresh();
  }

  /** Takes the bar away (the scene is shutting down). */
  destroy(): void {
    this._stopView();
    this._stopView = () => undefined;
    this._chip.destroy();
    this._wall.destroy();
    this._crate.destroy();
    this._gb.destroy();
    this._teach.destroy();
  }

  /** The "next one now" video was watched: the bank is topped up to the price and the purchase runs as any other. */
  private _chipBought(kind: BuyKind): void {
    const offers = this._offers;
    if (!offers || this._busy) return;
    const price = priceOf(offers, kind);
    const have = this._c.bank.coins;
    if (price === null || price === undefined) return;
    this._forceChip = false;
    if (have < price) this._c.bank.give(price - have);
    this.press(kind);
  }

  private _newGhost(): GhostSeat {
    const c = this._c;
    const ghost = new GhostSeat(
      c.scene,
      wallAreaFor(c.world),
      () => this._gb.tapped(),
      (seated) => ghostSlotFor(c.world.id, seated),
    );
    this._gb.attach(ghost);
    return ghost;
  }

  private _relayout(): void {
    this._ghost.destroy();
    this._ghost = this._newGhost();
    this._wall.relayout();
    this._crateKey = '';
    this._chip.place(this._wall.chipRect);
    this._refresh();
  }

  private _refresh(): void {
    const c = this._c;
    const save = saveManager.load();
    const seated = c.seated();
    const total = c.run.totalSeats;
    const coins = c.bank.coins;
    const offers = buyOffers(save, c.run.placeId, seated, total, c.economy);
    this._offers = offers;
    const mouse = usingMouse(readDeviceFacts(c.scene.game), c.input.isTouchAim());
    // New things appear one at a time in a session's first minutes (the disclosure gate).
    const shown = pacedShown(
      shownFor(save, c.run.placeId, coins, offers, this._blasterSeen),
      pacingAllows,
    );
    if (offers.blaster?.price !== this._seenPrice) {
      this._seenPrice = offers.blaster?.price;
      this._blasterSeen = false;
    }
    if (shown.blaster) this._blasterSeen = true;
    this._pictures.set('seat', seatPicture(c.world.id, seated));
    this._pictures.set('blaster', offers.blaster ? SPRITE_KEYS.gun(offers.blaster.gunId) : null);
    const items = chipCandidates(shown, offers);
    const forced = this._forceChip ? (items[0] ?? { kind: 'seat' as const, price: 1 }) : null;
    const hold = this._busy || !rewardedOffersOpen(padlocksBroken(save));
    const pick = chipPick(forced, items, coins, hold);
    this._chip.show(
      pick?.kind ?? null,
      pick ? (this._pictures.get(pick.kind) ?? null) : null,
      pick ? chipKey(pick) : null,
    );
    const open = shown.musician && !isComplete(save, c.run.placeId);
    const canSeat =
      offers.seat !== null && coins >= offers.seat && !this._busy && !this._ghost.waiting;
    this._ghost.setButtonLook(mouse, canSeat);
    this._ghost.refresh({
      seated,
      open,
      price: offers.seat ?? 0,
      coins,
      icon: seatIcon(c.world.id, seated),
    });
    this._gb.refresh(open, canSeat);
    this._teach.refresh({
      offers,
      shown,
      coins,
      busy: this._busy || this._ghost.waiting,
      seated,
      blocked: c.run.leaving || (c.blocked?.() ?? false),
      pointOf: (kind) => (kind === 'seat' ? this._ghost.point : this._crate.point),
    });
    this._refreshCrate(seated, open, shown.blaster, offers, coins);
    this._wall.refresh({
      items: {
        seat: {
          picture: this._pictures.get('seat') ?? null,
          price: shown.musician ? offers.seat : null,
        },
        blaster: { picture: null, price: null },
      },
      coins,
    });
  }

  /** The blaster crate: where it hovers (searched again when the band or the window changes) and what it says. */
  private _refreshCrate(
    seated: number,
    ghostOpen: boolean,
    shown: boolean,
    offers: BuyOffers,
    coins: number,
  ): void {
    const c = this._c;
    const finger = c.input.isTouchAim();
    const key = `${seated}|${ghostOpen}|${finger}`;
    if (key !== this._crateKey) {
      this._crateKey = key;
      this._crate.place(crateSpot(crateSearchFor(wallAreaFor(c.world), seated, ghostOpen, finger)));
    }
    const blaster = offers.blaster;
    const since = sinceBlasterBought(Date.now());
    const paused = isPaused(since);
    const price = blaster?.price ?? 0;
    this._crate.refresh({
      open: shown && blaster !== null,
      ready: blaster !== null && coins >= price && !this._busy,
      paused,
      pauseShare: pauseShare(since),
      gunId: blaster?.gunId ?? null,
      price,
      held: price > 0 ? coins / price : 0,
      mouse: usingMouse(readDeviceFacts(c.scene.game), finger),
    });
  }
}
