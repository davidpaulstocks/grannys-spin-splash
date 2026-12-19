/**
 * Everything the owner's "completing a place should feel immense" adds to a ride, behind four
 * calls from `TourBus`: the progress strip at the bottom (from the first frame), the place-complete
 * beat over the map while the bus is parked (`begin`), the pin and strewn coins and the strip's
 * little bus while it drives (`drive`), and the next place's title card with the badge ticking up
 * on arrival (`arrive`). Funnel: `place/<bucket>/complete` as the beat starts.
 */

import type Phaser from 'phaser';

import { saveManager } from '../../../systems/SaveManager';
import { placeCompleted } from '../../../systems/funnel';
import type { BusMapStage } from '../bus/BusMapStage';
import type { BusRoute } from '../bus/busMapRoute';
import { ArrivalCard } from './ArrivalCard';
import { bakeCompleteArt } from './completeArt';
import { completionBonus, placeIdAt, placeNumber } from './completeRules';
import { PlaceCompleteBeat } from './PlaceCompleteBeat';
import { RideStrip } from './RideStrip';
import { RoadExtras } from './RoadExtras';

export class RideExtras {
  private readonly _strip: RideStrip;
  private readonly _road: RoadExtras;
  private readonly _card: ArrivalCard;
  private _beat: PlaceCompleteBeat | null = null;
  private readonly _n: number;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _stage: BusMapStage,
    route: BusRoute,
    private readonly _fromId: string,
    private readonly _hasPrize: boolean,
    private readonly _lingerMs: number,
  ) {
    bakeCompleteArt(_scene);
    this._n = placeNumber(_fromId);
    this._strip = new RideStrip(_scene, this._n);
    this._road = new RoadExtras(_scene, (o) => _stage.addToMap(o), route, this._n + 1);
    this._card = new ArrivalCard(_scene);
  }

  /** The bus is parked at the place just completed: the beat plays. */
  begin(): void {
    placeCompleted(this._fromId);
    // The bonus is real: it is banked now and the coin pill shows the bank from its first frame.
    const save = saveManager.load();
    const bonus = completionBonus(this._n);
    saveManager.save({ ...save, vault: save.vault + bonus });
    this._beat = new PlaceCompleteBeat(this._scene, this._stage.fx, this._strip, {
      n: this._n,
      placeId: this._fromId,
      vault: save.vault,
      bonus,
      hasPrize: this._hasPrize,
      lingerMs: this._lingerMs,
    });
    this._beat.play();
  }

  /** The bus is `p` of the way along the road. */
  drive(p: number): void {
    this._strip.setRide(p);
    this._road.update(p);
  }

  /** The bus has arrived at the next place: its title card, the badge ticking up. */
  arrive(): void {
    const next = placeIdAt(this._n + 1);
    if (!next) return;
    this._road.clearPin();
    this._strip.arrive();
    this._card.show(this._n + 1, next, this._stage.fx);
  }

  destroy(): void {
    this._beat?.destroy();
    this._road.destroy();
    this._card.destroy();
    this._strip.destroy();
  }
}
