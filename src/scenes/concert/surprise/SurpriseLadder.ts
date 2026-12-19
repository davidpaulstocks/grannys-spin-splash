/**
 * Plays the surprise ladder (Poki research F3) for a new player: each rung is something the Concert
 * already has (a treat, a rain front, a shiny musician, a chest of coins, the golden gramophone, a
 * rainbow), one at a time, never closer than the disclosure gate allows. While
 * the ladder is being climbed the usual random events wait. Each rung is reported to Poki as
 * `surprise/<n>/start`. The session's place on the ladder survives a move to the next place.
 */

import { saveManager } from '../../../systems/SaveManager';
import { surpriseStarted } from '../../../systems/funnel';
import { sessionClock } from '../../../systems/sessionClock';
import { showBanner } from '../../../ui/Banner';
import { formatCount } from '../../../utils/formatCount';
import { view } from '../../../utils/view';
import type { ConcertBank } from '../ConcertBank';
import { CONCERT_ECONOMY } from '../concertEconomy';
import type { ConcertRun } from '../concertFrame';
import type { ConcertKit } from '../concertKit.types';
import { freedCount, padlocksBroken } from '../concertState';
import type { ConcertAds } from '../ConcertAds';
import type { WeatherKind } from '../events/weather.data';
import type { VariantLayer } from '../variants/VariantLayer';
import { pacingAllows } from './pacing';
import {
  COINS_BANNER_FADE_MS,
  COINS_BANNER_MS,
  COINS_BANNER_Y_SHARE,
  COINS_CHEST_SEATS,
  LADDER_MAX_FREED,
  type SurpriseKind,
} from './surprise.data';
import { FRESH_LADDER, ladderActive, stepLadder, type LadderState } from './surpriseRules';

/** Where the session has got to on the ladder (kept across places). */
let progress: LadderState = FRESH_LADDER;

/** The ladder starts over (dev tools and tests). */
export function resetLadder(): void {
  progress = FRESH_LADDER;
}

/** The parts of the Concert the ladder reaches into. */
export interface LadderParts {
  readonly kit: ConcertKit;
  readonly run: ConcertRun;
  readonly bank: ConcertBank;
  readonly variants: VariantLayer;
  readonly ads: ConcertAds;
  /** Starts a weather front; false when one is on. */
  readonly weather: (kind: WeatherKind) => boolean;
  /** A weather front is running. */
  readonly weatherRunning: () => boolean;
  /** A wall enemy (a splat, bloomers, a thief or blocker) is out. */
  readonly enemyOut: () => boolean;
}

export class SurpriseLadder {
  private readonly _newPlayer: boolean;

  constructor(private readonly _p: LadderParts) {
    this._newPlayer = freedCount(saveManager.load()) <= LADDER_MAX_FREED;
  }

  /** True while the ladder is being climbed, so the usual random events wait. */
  get active(): boolean {
    return this._newPlayer && ladderActive(progress, sessionClock.liveMs);
  }

  /** One frame, once the player has begun. */
  update(): void {
    if (!this.active || !this._p.run.started) return;
    const { fire, state } = stepLadder(progress, {
      liveMs: sessionClock.liveMs,
      blocked: this._blocked(),
      padlocks: padlocksBroken(saveManager.load()),
      gateOpen: () => pacingAllows('event'),
    });
    if (!fire) return;
    progress = state;
    if (this._deliver(fire.kind)) surpriseStarted(state.next);
  }

  private _blocked(): boolean {
    const { kit } = this._p;
    return (
      this._p.weatherRunning() ||
      this._p.enemyOut() ||
      kit.visitors.hasLive('treat') ||
      kit.visitors.hasLive('sitter') ||
      kit.visitors.hasLive('blocker') ||
      kit.frenzy.active
    );
  }

  private _deliver(kind: SurpriseKind): boolean {
    const p = this._p;
    switch (kind) {
      case 'treat':
        return p.kit.visitors.summonKind('treat');
      case 'rain':
      case 'rainbow':
        return p.weather(kind);
      case 'shiny':
        return this._shiny();
      case 'coins':
        return this._coins();
      case 'gramophone':
        return p.ads.onEvent('padlock');
    }
  }

  /** The first musician that can take it turns shiny. */
  private _shiny(): boolean {
    const seats = this._p.kit.wall.spinners.length;
    for (let seat = seats - 1; seat >= 0; seat--)
      if (this._p.variants.give(seat, 'shiny')) return true;
    return false;
  }

  /** A chest of coins: the next musician's price, banked at once, with a burst at the counter. */
  private _coins(): boolean {
    const { kit, run, bank } = this._p;
    const price = CONCERT_ECONOMY.seatPrice(run.placeId, kit.wall.spinners.length + 1);
    const gift = Math.max(1, Math.round(price * COINS_CHEST_SEATS));
    bank.give(gift);
    const banner = showBanner(
      kit.scene,
      view.centreX,
      view.top + view.height * COINS_BANNER_Y_SHARE,
      `+${formatCount(gift)}`,
      '#FFC93C',
      'displayL',
    );
    kit.scene.tweens.add({
      targets: banner,
      alpha: 0,
      delay: COINS_BANNER_MS,
      duration: COINS_BANNER_FADE_MS,
      onComplete: () => banner.destroy(),
    });
    return true;
  }
}
