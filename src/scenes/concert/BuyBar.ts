/**
 * The Concert's buy bar and ghost seat: buttons (the next blaster, the next helper level), disclosed one at a time by `buyBarShown`, and the ghost seat on the
 * wall, which buys the same musician. A purchase pours coins from the bank's counter into the
 * button (or the ghost) while the number drains, then the scene's own purchase runs. State is read
 * a few times a second, not every frame. A slot is kept for the "next one now" chip.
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
import { BAR_DEPTH, BAR_REFRESH_MS, PURCHASE_LOCK_MS } from './buyBar.data';
import { buyBarLayout, type BuyRect } from './buyBarLayout';
import { BuyButton } from './BuyButton';
import { buyOffers, priceOf, shownFor, type BuyKind, type BuyOffers } from './buyOffers';
import type { ConcertBank } from './ConcertBank';
import type { ConcertEconomy } from './concertEconomy.types';
import type { ConcertRun } from './concertFrame';
import { GhostSeat } from './GhostSeat';
import { chipCandidates, chipItem, chipKey, rewardedOffersOpen } from './gramophoneRules';
import { ItemChip } from './ItemChip';
import { itemOffers } from './rewardedAsk';
import { isComplete, padlocksBroken } from './concertState';
import { helperFaceKey } from './helperFace';
import { pacedShown } from './surprise/pacedShown';
import { pacingAllows } from './surprise/pacing';
import { BuyTeaching } from './teach/BuyTeaching';
import { seatIcon, seatPicture } from './seatPicture';
import { GhostBuy } from './wallBuy/GhostBuy';
import type { GhostPort } from './wallBuy/GhostPort';
import { WallBuy } from './wallBuy/WallBuy';
import { mouseBuying } from './wallBuy/wallBuyRules';

const KINDS: readonly BuyKind[] = ['seat', 'blaster', 'helper'];

/** What the bar needs from the scene. */
export interface BuyBarConfig {
  readonly scene: Phaser.Scene;
  readonly world: WorldDef;
  readonly input: InputManager;
  /** Where water and presses meet the ghost seat. */
  readonly ghost: GhostPort;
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
  private readonly _buttons = new Map<BuyKind, BuyButton>();
  private _ghost: GhostSeat;
  private readonly _gb: GhostBuy;
  private readonly _chip: ItemChip;
  private readonly _pictures = new Map<BuyKind, string | null>();
  private _blasterSeen = false;
  private _busy = false;
  private _forceChip = false;
  private _sinceRefresh = BAR_REFRESH_MS;
  private _offers: BuyOffers | null = null;
  private _mouse: boolean | null = null;
  private readonly _wall: WallBuy;
  private readonly _teach: BuyTeaching;
  private _stopView: () => void;

  constructor(private readonly _c: BuyBarConfig) {
    const rects = buyBarLayout().buttons;
    for (const kind of KINDS) this._addButton(kind, rects[kind]);
    this._gb = new GhostBuy(_c.scene, _c.ghost, () => this.press('seat'));
    this._ghost = this._newGhost();
    this._wall = new WallBuy(_c.scene, _c.input, (kind) => this.press(kind));
    this._teach = new BuyTeaching(_c.scene);
    this._chip = new ItemChip(_c.scene, buyBarLayout().chip, _c.input, (kind) =>
      this._chipBought(kind),
    );
    // A window turned or resized: the buttons stand in their new slots.
    this._stopView = onViewChange(() => this._relayout());
    _c.scene.events.once('shutdown', () => this.destroy());
    this._refresh();
  }

  /** One frame: reads the state a few times a second. */
  update(deltaMs: number): void {
    this._gb.update(deltaMs);
    this._sinceRefresh += deltaMs;
    if (this._sinceRefresh < BAR_REFRESH_MS) return;
    this._sinceRefresh = 0;
    this._refresh();
  }

  /**
   * A press on a button or on the ghost seat (or the water filling its ring). The purchase is made at
   * once; the button pops and locks for a moment, and the pour of coins is only the flourish after it.
   */
  press(kind: BuyKind): void {
    const offers = this._offers;
    if (this._busy || !offers) return;
    const price = priceOf(offers, kind);
    const have = this._c.bank.coins;
    if (price === null || price === undefined || have < price) return;
    this._busy = true;
    const target = kind === 'seat' ? this._ghost : this._buttons.get(kind);
    const to = (this._mouse ? this._wall.point(kind) : null) ?? target?.point ?? this._c.counter();
    const from = this._c.counter();
    if (kind === 'seat') {
      this._ghost.pop();
      this._gb.reset();
    } else if (this._mouse) this._wall.pop(kind);
    else this._buttons.get(kind)?.pop();
    const bought = this._c.buy(kind);
    if (bought) {
      const origin = this._mouse ? this._ghost.point : (this._buttons.get('seat')?.point ?? null);
      this._teach.bought(kind, origin, this._ghost.home, this._pictures.get('seat') ?? null);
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
    const ghost = new GhostSeat(c.scene, wallAreaFor(c.world), () => this._gb.tapped());
    this._gb.attach(ghost);
    return ghost;
  }

  private _addButton(kind: BuyKind, rect: BuyRect): void {
    this._buttons.get(kind)?.destroy();
    this._buttons.set(
      kind,
      new BuyButton(this._c.scene, rect, this._c.input, () => this.press(kind)),
    );
  }

  private _relayout(): void {
    const rects = buyBarLayout().buttons;
    for (const kind of KINDS) this._addButton(kind, rects[kind]);
    this._ghost.destroy();
    this._ghost = this._newGhost();
    this._chip.place(this._mouse ? this._wall.chipRect : buyBarLayout().chip);
    this._wall.relayout();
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
    const mouse = mouseBuying(readDeviceFacts(c.scene.game), c.input.isTouchAim());
    if (mouse !== this._mouse) this._setMouse(mouse);
    // New things appear one at a time in a session's first minutes (the disclosure gate).
    const shown = pacedShown(
      shownFor(save, c.run.placeId, coins, offers, this._blasterSeen),
      pacingAllows,
    );
    if (shown.blaster) this._blasterSeen = true;
    const state = (
      price: number | null,
      on: boolean,
    ): { price: number | null; coins: number; busy: boolean } => ({
      price: on && !mouse ? price : null,
      coins,
      busy: this._busy,
    });
    const seat = this._buttons.get('seat');
    this._pictures.set('seat', seatPicture(c.world.id, seated));
    seat?.setPicture(this._pictures.get('seat') ?? null);
    // The wall's empty seat buys a musician for a finger too.
    seat?.refresh(state(null, false));
    const blaster = this._buttons.get('blaster');
    this._pictures.set('blaster', offers.blaster ? SPRITE_KEYS.gun(offers.blaster.gunId) : null);
    blaster?.setPicture(this._pictures.get('blaster') ?? null);
    blaster?.refresh(state(offers.blaster?.price ?? null, shown.blaster));
    const helper = this._buttons.get('helper');
    this._pictures.set('helper', helperFaceKey(save));
    helper?.setPicture(this._pictures.get('helper') ?? null);
    helper?.refresh(state(offers.helper, shown.helper));
    const items = chipCandidates(shown, offers);
    const forced = this._forceChip ? (items[0] ?? { kind: 'seat' as const, price: 1 }) : null;
    const offersOpen = rewardedOffersOpen(padlocksBroken(save));
    const pick = this._busy || !offersOpen ? null : (forced ?? chipItem(items, coins, itemOffers));
    this._chip.show(
      pick?.kind ?? null,
      pick ? (this._pictures.get(pick.kind) ?? null) : null,
      pick ? chipKey(pick) : null,
    );
    const open = shown.musician && !isComplete(save, c.run.placeId);
    const canSeat = offers.seat !== null && coins >= offers.seat && !this._busy;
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
      busy: this._busy,
      seated,
      helperLevel: save.concertHelperLevel ?? 0,
      blocked: c.run.leaving || (c.blocked?.() ?? false),
      mouse,
      pointOf: (kind) => this._teachPoint(kind, mouse),
      ghost: this._ghost.point,
      seatButton: this._buttons.get('seat')?.point ?? null,
    });
    this._wall.refresh({
      items: {
        seat: {
          picture: this._pictures.get('seat') ?? null,
          price: shown.musician ? offers.seat : null,
        },
        blaster: {
          picture: this._pictures.get('blaster') ?? null,
          price: shown.blaster ? (offers.blaster?.price ?? null) : null,
        },
        helper: {
          picture: this._pictures.get('helper') ?? null,
          price: shown.helper ? offers.helper : null,
        },
      },
      coins,
      busy: this._busy,
      ghost: open ? this._ghost.home : null,
    });
  }

  /** Mouse or finger took over: the corner buttons or the wall's targets show, and the chip moves to its home. */
  private _setMouse(mouse: boolean): void {
    this._mouse = mouse;
    this._wall.setActive(mouse);
    this._chip.place(mouse ? this._wall.chipRect : buyBarLayout().chip);
  }

  /** Where a press for `kind` lands: the ghost for a musician; for a blaster or helper its corner button (finger) or the rig or bubble (mouse). */
  private _teachPoint(kind: BuyKind, mouse: boolean): { x: number; y: number } | null {
    if (kind === 'seat') return this._ghost.point;
    return mouse ? this._wall.point(kind) : (this._buttons.get(kind)?.point ?? null);
  }
}
