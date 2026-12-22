/**
 * The three new props (hoop, rubber duck, see-saw): fixtures on the edge strips, each placed at the
 * first free spot that clears the rails' keep-clear zones (muzzle, Gong, cage) and the beach ball.
 * They come on stage with the ball after the first half-minute, and water that passes over them
 * (a bolt's path) is their only input. Behind `?arm=props:off`.
 */

import { BALL_FOOTPRINT, DUCK, HOOP, SEESAW } from './fixture.data';
import { Duck } from './Duck';
import { placeFixtures, type Rect } from './fixtureRules';
import { Hoop } from './Hoop';
import { bakePropArt } from './propArt';
import type { PropHost } from './propHost.types';
import { SeeSaw } from './SeeSaw';
import { BALL_RADIUS_PX, BALL_START_FROM_LEFT_PX } from './props.data';
import type { Zone } from '../rails/railRules';

/** The giant duck's footprint half height: its drawn head to belly, half of 188 px. */
const DUCK_FOOT_HH = 94;

export class PropSet {
  hoop: Hoop | null = null;
  duck: Duck | null = null;
  seesaw: SeeSaw | null = null;
  private _placed = false;
  private _shown = false;

  constructor(private readonly _h: PropHost) {
    bakePropArt(_h.scene);
  }

  /** The ball's footprint, which the props keep clear of. */
  private _ball(): Rect {
    return {
      x: this._h.bounds.left + BALL_START_FROM_LEFT_PX,
      y: this._h.bounds.bottom - BALL_RADIUS_PX,
      hw: BALL_FOOTPRINT.hw,
      hh: BALL_FOOTPRINT.hh,
    };
  }

  /** Chooses the spots (once, when the props are first wanted, so the zones are known). */
  private _place(zones: readonly Zone[]): void {
    this._placed = true;
    const spots = placeFixtures(
      this._h.bounds,
      zones,
      [this._ball()],
      [
        { id: 'hoop', hw: HOOP.hw, hh: HOOP.hh, slots: HOOP.slots },
        {
          id: 'duck',
          hw: (DUCK.smallPx * DUCK.giantMul) / 2,
          hh: DUCK_FOOT_HH,
          slots: DUCK.slots,
        },
        { id: 'seesaw', hw: SEESAW.hw, hh: SEESAW.hh, slots: SEESAW.slots },
      ],
    );
    const hoop = spots.hoop;
    const duck = spots.duck;
    const saw = spots.seesaw;
    if (hoop) this.hoop = new Hoop(this._h, hoop);
    if (duck) this.duck = new Duck(this._h, duck);
    if (saw) this.seesaw = new SeeSaw(this._h, saw);
  }

  /** The props come on stage: `ball` is where the beach ball is. */
  show(zones: () => Zone[]): void {
    if (this._shown) return;
    this._shown = true;
    if (!this._placed) this._place(zones());
    this.hoop?.show();
    this.duck?.show();
    this.seesaw?.show();
  }

  /** A bolt moved from (x0, y0) to (x1, y1) at `now` ms. */
  bolt(x0: number, y0: number, x1: number, y1: number, now: number): void {
    this.duck?.bolt(x0, y0, x1, y1, now);
    this.seesaw?.bolt(x0, y0, x1, y1, now);
  }

  update(dtS: number, ball: { x: number; y: number; up: boolean }): void {
    this.hoop?.update(ball);
    this.duck?.update(dtS);
    this.seesaw?.update(dtS);
  }

  destroy(): void {
    this.hoop?.destroy();
    this.duck?.destroy();
    this.seesaw?.destroy();
  }
}
