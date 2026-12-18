/**
 * Musician variants on the Concert's stage: gives the best variant to a seat, draws it on the
 * musician (a ring behind, tinted blades, a badge, a burst of stars), pays it, saves it per seat
 * and watches the weather for the chances (Wet in rain, Rainbow under a rainbow, Gold in a golden
 * hour). A shiny is rolled when a seat is bought. The spinners are rebuilt whenever the band
 * grows, so the pictures are put on again whenever a seat's spinner is a new one.
 */

import type Phaser from 'phaser';

import { SpinnerState } from '../../../entities/spinner/spinner.types';
import type { Spinner } from '../../../entities/spinner/Spinner';
import { saveManager } from '../../../systems/SaveManager';
import { variantFirst, weatherStarted } from '../../../systems/funnel';
import { liveWeight } from '../concertEconomy';
import type { ConcertKit } from '../concertKit.types';
import type { WeatherKind } from '../events/weather.data';
import { addBaked } from '../../../utils/bake';
import {
  BADGE_OFFSET_SHARE,
  VARIANT_BURST_SCALE,
  VARIANT_FUNNEL,
  VARIANT_LOOK,
  type VariantKind,
} from './variant.data';
import { badgeKey, bakeVariantArt, ringKey } from './variantArt';
import {
  hasShiny,
  multiplierOf,
  pickGoldSeat,
  rollShiny,
  rollWet,
  seatPurchases,
  variantsOf,
  withVariant,
  type Rng,
  type SeatVariants,
} from './variantRules';

/** The blade is the second child of a spinner (after its glow). */
const BLADE_INDEX = 1;
const DATA_KIND = 'variantKind';
const DATA_PARTS = 'variantParts';

interface Parts {
  readonly ring: Phaser.GameObjects.Image;
  readonly badge: Phaser.GameObjects.Image;
}

export class VariantLayer {
  private _variants: SeatVariants;
  private _wasFull: boolean[] = [];
  private _lastWeather: WeatherKind | null = null;

  constructor(
    private readonly _kit: ConcertKit,
    private readonly _placeId: string,
    private readonly _weather: () => WeatherKind | null,
    private readonly _rng: Rng = Math.random,
  ) {
    this._variants = variantsOf(saveManager.load(), _placeId);
    this._kit.pay.payWeight = (s) =>
      liveWeight(
        multiplierOf(this._variants[this._kit.wall.spinners.indexOf(s)]),
        this._kit.pay.coinScale,
      );
  }

  /** The variants now held, by seat. */
  get variants(): SeatVariants {
    return this._variants;
  }

  /** A seat was just bought: it may arrive shiny (one in twelve, sure by the sixth purchase). */
  seatBought(): void {
    const seat = this._kit.wall.spinners.length - 1;
    const save = saveManager.load();
    if (rollShiny(seatPurchases(save), hasShiny(save), this._rng)) this.give(seat, 'shiny');
  }

  /** Gives `seat` the variant if it beats what it holds: saved, burst of stars, funnel. */
  give(seat: number, kind: VariantKind): boolean {
    const spinner = this._kit.wall.spinners[seat];
    if (!spinner) return false;
    const before = this._variants[seat];
    const next = withVariant(saveManager.load(), this._placeId, seat, kind);
    this._variants = variantsOf(next, this._placeId);
    if (this._variants[seat] === before) return false;
    saveManager.save(next);
    this._show(spinner, this._variants[seat] ?? kind);
    this._kit.fx.burstAt(
      spinner.x,
      spinner.y,
      spinner.def.r * spinner.scaleX * VARIANT_BURST_SCALE,
    );
    variantFirst(VARIANT_FUNNEL[kind]);
    return true;
  }

  /** One frame: puts pictures on new spinners and rolls the weather's chances. */
  update(): void {
    const spinners = this._kit.wall.spinners;
    spinners.forEach((spinner, seat) => {
      const kind = this._variants[seat];
      if (kind && spinner.getData(DATA_KIND) !== kind) this._show(spinner, kind);
    });
    this._weatherStep(spinners);
  }

  private _weatherStep(spinners: readonly Spinner[]): void {
    const weather = this._weather();
    if (weather !== this._lastWeather) {
      this._lastWeather = weather;
      if (weather) {
        weatherStarted(weather);
        if (weather === 'goldenHour') this.give(pickGoldSeat(spinners.length, this._rng), 'gold');
      }
    }
    spinners.forEach((spinner, seat) => {
      const full = spinner.playingState === SpinnerState.FULL;
      if (full && weather === 'rain' && !this._wasFull[seat] && rollWet(this._rng))
        this.give(seat, 'wet');
      if (full && weather === 'rainbow') this.give(seat, 'rainbow');
      this._wasFull[seat] = full;
    });
  }

  private _show(spinner: Spinner, kind: VariantKind): void {
    const scene = this._kit.scene;
    const old = spinner.getData(DATA_PARTS) as Parts | undefined;
    old?.ring.destroy();
    old?.badge.destroy();
    bakeVariantArt(scene, kind, spinner.def.r);
    const blade = spinner.list[BLADE_INDEX] as Phaser.GameObjects.Image | undefined;
    blade?.setTint(VARIANT_LOOK[kind].tint);
    const ring = addBaked(scene, ringKey(kind, spinner.def.r));
    spinner.addAt(ring, 0);
    const offset = spinner.def.r * BADGE_OFFSET_SHARE;
    const badge = addBaked(scene, badgeKey(kind)).setPosition(offset, -offset);
    spinner.add(badge);
    spinner.setData(DATA_KIND, kind);
    spinner.setData(DATA_PARTS, { ring, badge } satisfies Parts);
  }
}
