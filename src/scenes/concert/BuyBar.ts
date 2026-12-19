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
import { markPaidBlasterBought } from './blasterPause';
import { BAR_DEPTH, BAR_REFRESH_MS, PURCHASE_LOCK_MS } from './buyBar.data';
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
import { CrateDriver } from './wallBuy/CrateDriver';
import { GhostBuy } from './wallBuy/GhostBuy';
import { transform } from './wallBuy/BullseyeFx';
import { rewardHit } from './wallBuy/hitReward';
import { setCoinTarget } from './coinTarget';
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
  private readonly _crate: CrateDriver;
  private readonly _teach: BuyTeaching;
  private _stopView: () => void;

  constructor(private readonly _c: BuyBarConfig) {
    this._gb = new GhostBuy(_c.scene, _c.ghost, () => this.press('seat'));
    this._ghost = this._newGhost();
    this._wall = new WallBuy(_c.scene);
    this._crate = new CrateDriver(_c.scene, _c.world, _c.crate, () => this.press('blaster'));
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
    const seatAt = { ...this._ghost.point };
    const seatRadius = this._ghost.home?.radius ?? 0;
    const seatKey = this._ghost.targetKey;
    const from = this._c.counter();
    if (kind === 'seat') {
      this._ghost.pop();
      this._gb.reset();
    } else this._crate.burst();
    const bought = this._c.buy(kind);
    if (bought) {
      if (kind === 'seat') {
        rewardHit(
          this._c.scene,
          this._c.bank,
          this._c.run.placeId,
          this._gb,
          price,
          seatAt,
          seatRadius,
        );
        transform(this._c.scene, seatAt, seatRadius, seatKey, this._pictures.get('seat') ?? null);
      }
      if (kind === 'blaster') markPaidBlasterBought(Date.now());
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
    setCoinTarget(null);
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
    ghost.visitorProbe = () => c.ghost.visitorAt();
    this._gb.attach(ghost);
    return ghost;
  }

  private _relayout(): void {
    this._ghost.destroy();
    this._ghost = this._newGhost();
    this._wall.relayout();
    this._crate.relayout();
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
    this._gb.refresh(
      open,
      canSeat,
      Math.max(0, seated - 1),
      offers.seat ? coins / offers.seat : 0,
      c.input.isTouchAim(),
    );
    // While the next musician is being saved for, every coin earned flies into the ghost seat's arc.
    setCoinTarget(open && !canSeat && !this._busy ? () => this._ghost.point : null);
    this._teach.refresh({
      offers,
      shown,
      coins,
      busy: this._busy || this._ghost.waiting,
      seated,
      blocked: c.run.leaving || (c.blocked?.() ?? false),
      pointOf: (kind) => (kind === 'seat' ? this._ghost.point : this._crate.point),
    });
    this._crate.refresh({
      seated,
      ghostOpen: open,
      finger: c.input.isTouchAim(),
      shown: shown.blaster,
      gunId: offers.blaster?.gunId ?? null,
      price: offers.blaster?.price ?? null,
      coins,
      busy: this._busy,
      placeEnd: isComplete(save, c.run.placeId) || c.run.leaving || (c.blocked?.() ?? false),
      counter: c.counter(),
    });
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
}
