/**
 * The Concert's buy bar and ghost seat: one to three big buttons (a musician, the next blaster,
 * the next helper level), disclosed one at a time by `buyBarShown`, and the ghost seat on the
 * wall, which buys the same musician. A purchase pours coins from the bank's counter into the
 * button (or the ghost) while the number drains, then the scene's own purchase runs. State is read
 * a few times a second, not every frame. There is a reserved slot for the "next one now" chip.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { musicianAt, resolveScore } from '../../audio/scores';
import { iconFor } from '../../audio/orchestra/icons';
import { BANDLEADERS } from '../../entities/bandleader/bandleader.data';
import { wallAreaFor } from '../../entities/world/wallBuilder';
import type { WorldDef } from '../../entities/world/world.types';
import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import type { InputManager } from '../../systems/InputManager';
import { saveManager } from '../../systems/SaveManager';
import { pourCoins } from '../../ui/CoinPour';
import { onViewChange } from '../../utils/view';
import { BAR_DEPTH, BAR_REFRESH_MS } from './buyBar.data';
import { buyBarLayout, type BuyRect } from './buyBarLayout';
import { BuyButton } from './BuyButton';
import { buyOffers, shownFor, type BuyKind, type BuyOffers } from './buyOffers';
import type { ConcertBank } from './ConcertBank';
import type { ConcertEconomy } from './concertEconomy.types';
import type { ConcertRun } from './concertFrame';
import { GhostSeat } from './GhostSeat';
import { freedCount, isComplete } from './concertState';

const KINDS: readonly BuyKind[] = ['seat', 'blaster', 'helper'];

/** What the bar needs from the scene. */
export interface BuyBarConfig {
  readonly scene: Phaser.Scene;
  readonly world: WorldDef;
  readonly input: InputManager;
  readonly bank: ConcertBank;
  readonly economy: ConcertEconomy;
  readonly run: ConcertRun;
  /** Musicians on stage now. */
  readonly seated: () => number;
  /** Where the coin counter is (a pour leaves from here). */
  readonly counter: () => { x: number; y: number };
  /** Makes the purchase (charges, saves, shows); true when bought. */
  readonly buy: (kind: BuyKind) => boolean;
}

export class BuyBar {
  private readonly _buttons = new Map<BuyKind, BuyButton>();
  private _ghost: GhostSeat;
  private _blasterSeen = false;
  private _busy = false;
  private _sinceRefresh = BAR_REFRESH_MS;
  private _offers: BuyOffers | null = null;
  private _stopView: () => void;

  constructor(private readonly _c: BuyBarConfig) {
    const rects = buyBarLayout().buttons;
    for (const kind of KINDS) this._addButton(kind, rects[kind]);
    this._ghost = this._newGhost();
    // A window turned or resized: the buttons stand in their new slots.
    this._stopView = onViewChange(() => this._relayout());
    _c.scene.events.once('shutdown', () => this.destroy());
    this._refresh();
  }

  /** One frame: reads the state a few times a second. */
  update(deltaMs: number): void {
    this._sinceRefresh += deltaMs;
    if (this._sinceRefresh < BAR_REFRESH_MS) return;
    this._sinceRefresh = 0;
    this._refresh();
  }

  /** A press on a button or on the ghost seat: pours the coins, then buys. */
  press(kind: BuyKind): void {
    const offers = this._offers;
    if (this._busy || !offers) return;
    const price =
      kind === 'seat' ? offers.seat : kind === 'helper' ? offers.helper : offers.blaster?.price;
    const have = this._c.bank.coins;
    if (price === null || price === undefined || have < price) return;
    this._busy = true;
    const target = kind === 'seat' ? this._ghost : this._buttons.get(kind);
    this._c.run.counterOverride = have;
    let poured = false;
    pourCoins({
      scene: this._c.scene,
      from: this._c.counter(),
      to: target?.point ?? this._c.counter(),
      have,
      price,
      setCounter: (value) => {
        if (!poured) this._c.run.counterOverride = value;
      },
      depth: BAR_DEPTH + 1,
      onDone: () => {
        poured = true;
        this._c.run.counterOverride = null;
        this._busy = false;
        this._c.buy(kind);
        this._refresh();
      },
    });
  }

  /** Takes the bar away (the scene is shutting down). */
  destroy(): void {
    this._stopView();
    this._stopView = () => undefined;
  }

  private _newGhost(): GhostSeat {
    const c = this._c;
    return new GhostSeat(c.scene, wallAreaFor(c.world), c.input, () => this.press('seat'));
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
    const shown = shownFor(save, c.run.placeId, coins, offers, this._blasterSeen);
    if (shown.blaster) this._blasterSeen = true;
    const state = (
      price: number | null,
      on: boolean,
    ): { price: number | null; coins: number; busy: boolean } => ({
      price: on ? price : null,
      coins,
      busy: this._busy,
    });
    const seat = this._buttons.get('seat');
    seat?.setPicture(this._seatPicture(seated));
    seat?.refresh(state(offers.seat, shown.musician));
    const blaster = this._buttons.get('blaster');
    blaster?.setPicture(offers.blaster ? SPRITE_KEYS.gun(offers.blaster.gunId) : null);
    blaster?.refresh(state(offers.blaster?.price ?? null, shown.blaster));
    const helper = this._buttons.get('helper');
    helper?.setPicture(this._helperPicture(save));
    helper?.refresh(state(offers.helper, shown.helper));
    this._ghost.refresh({
      seated,
      open: offers.seat !== null && !isComplete(save, c.run.placeId),
      price: offers.seat ?? 0,
      coins,
      icon: this._seatIcon(seated),
    });
  }

  private _seatIcon(seated: number): ReturnType<typeof iconFor> | undefined {
    const score = resolveScore(this._c.world.id);
    const part = score.seats.find((p) => p.id === score.lineup[seated]);
    return part ? iconFor(part) : undefined;
  }

  private _seatPicture(seated: number): string | null {
    const icon = this._seatIcon(seated);
    return icon && musicianAt(this._c.world.id, seated) ? SPRITE_KEYS.instrumentIcon(icon) : null;
  }

  /** The newest freed bandleader's face; null (a note) before any is free. */
  private _helperPicture(save: ReturnType<typeof saveManager.load>): string | null {
    if (freedCount(save) < 1) return null;
    const newest = [...MAP_PLACES].reverse().find((p) => isComplete(save, p.id));
    return BANDLEADERS.find((l) => l.worldId === newest?.id)?.spriteKey ?? null;
  }
}
