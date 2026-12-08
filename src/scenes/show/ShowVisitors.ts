/**
 * The Show's visitors: the existing visitor director, driven by the Show's own timetable
 * (`ShowVisitorSchedule`), clock, coins and band. A thief steals from the show's coins and gives
 * them back if squirted off; a blocker silences what it covers, which the wetness then feels.
 * The place's visitor art is asked for on demand when the director is made.
 */

import type Phaser from 'phaser';

import { castForGig } from '../../entities/visitor/visitorSchedule';
import type { VisitorAimPoint } from '../../entities/visitor/Visitor';
import type { GrannyTalents } from '../../entities/granny/granny.types';
import type { GunDef } from '../../entities/gun/gun.types';
import type { Spinner } from '../../entities/spinner/Spinner';
import { SpinnerState } from '../../entities/spinner/spinner.types';
import { GIGS_PER_VENUE, gigFor } from '../../entities/world/gigs.data';
import type { WorldDef } from '../../entities/world/world.types';
import type { WaterParticle } from '../../entities/waterParticle/WaterParticle';
import { VisitorDirector } from '../game/VisitorDirector';
import type { ShowPay } from './ShowPay';
import { ShowVisitorSchedule, showCast } from './ShowVisitorSchedule';
import { fullBand, visitorScale } from './showRules';

/** The share of the band at full speed from which an act is "nearly won" and no visitor starts. */
const NEARLY_WON_FULL_SHARE = 0.85;

export interface ShowVisitorsDeps {
  readonly scene: Phaser.Scene;
  readonly world: WorldDef;
  readonly gun: GunDef;
  readonly talents: GrannyTalents;
  readonly pay: ShowPay;
  readonly spinners: () => readonly Spinner[];
  readonly frenzyActive: () => boolean;
  /** The act being played, 0-based. */
  readonly act: () => number;
  readonly firstShow: boolean;
}

export class ShowVisitors {
  private readonly _director: VisitorDirector;

  constructor(private readonly _d: ShowVisitorsDeps) {
    // A late gig's cast and toughness: the show is the whole band, so its visitors are a late gig's.
    const gig = gigFor(_d.world, GIGS_PER_VENUE - 1);
    const cast = showCast(castForGig(_d.world.id, gig.index), _d.firstShow);
    const pay = _d.pay;
    this._director = new VisitorDirector({
      scene: _d.scene,
      world: _d.world,
      gig,
      gun: _d.gun,
      spinners: _d.spinners,
      frenzyActive: _d.frenzyActive,
      talents: _d.talents,
      schedule: new ShowVisitorSchedule(cast, _d.act),
      thirdStar: visitorScale(fullBand(_d.world), _d.gun.coinBoost),
      reward: {
        steal: (amount, to) => pay.steal(amount, to),
        payBurst: (from, amount) => pay.payBurst(from, amount),
        groove: pay.groove,
        onSpinnerStateChange: (_s, from, to, time) => pay.onSpinnerStateChange(from, to, time),
      },
    });
  }

  /** Where the aim may lock onto a visitor. */
  get aimPoints(): readonly VisitorAimPoint[] {
    return this._director.aimPoints;
  }

  /** The visitors on stage, by id. */
  get liveIds(): readonly string[] {
    return this._director.liveIds;
  }

  /** Water against the visitors; true when one took the particle. */
  tryBlock(particle: WaterParticle): boolean {
    return this._director.tryBlock(particle);
  }

  /** One frame. `allowed` is true while a visitor may start (an act in play, not nearly won). */
  update(time: number, deltaMs: number, allowed: boolean): void {
    this._director.update(time, deltaMs, allowed && !this._nearlyWon(), Infinity);
  }

  /** Sends everyone away (an act is won, the show has ended). */
  dismissAll(): void {
    this._director.dismissAll();
  }

  private _nearlyWon(): boolean {
    const band = this._d.spinners();
    const full = band.filter((s) => s.playingState === SpinnerState.FULL).length;
    return band.length > 0 && full >= band.length * NEARLY_WON_FULL_SHARE;
  }
}
