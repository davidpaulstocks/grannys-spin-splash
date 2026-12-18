/**
 * The Show's visitors: the existing visitor director, driven by the Show's own timetable
 * (`ShowVisitorSchedule`), clock, coins and band. A thief steals from the show's coins and gives
 * them back if squirted off; a blocker silences what it covers, which the wetness then feels.
 * The place's visitor art is asked for on demand when the director is made.
 */

import type Phaser from 'phaser';

import { castFor, castForGig } from '../../entities/visitor/visitorSchedule';
import { VISITOR_DEFS } from '../../entities/visitor/visitor.data';
import type { VisitorKind } from '../../entities/visitor/visitor.types';
import type { VisitorAimPoint } from '../../entities/visitor/Visitor';
import type { GrannyTalents } from '../../entities/granny/granny.types';
import type { GunDef } from '../../entities/gun/gun.types';
import type { Spinner } from '../../entities/spinner/Spinner';
import { SpinnerState } from '../../entities/spinner/spinner.types';
import { GIGS_PER_VENUE, gigFor } from '../../entities/world/gigs.data';
import type { WorldDef } from '../../entities/world/world.types';
import type { WaterParticle } from '../../entities/waterParticle/WaterParticle';
import { BlockerVisitor } from '../../entities/visitor/BlockerVisitor';
import { ThiefVisitor } from '../../entities/visitor/ThiefVisitor';
import { VisitorDirector } from '../game/VisitorDirector';
import type { ShowPay } from './ShowPay';
import type { ShowMenace } from './menace/ShowMenace';
import type { MenaceSource } from './menace/menaceRules';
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
  /** Told when a blocker or thief is soaked away, so what it hurt springs back and what it held returns. */
  readonly menace: ShowMenace;
}

/** A badge hangs this far above a thief's middle, and above the top of a blocker's cluster, px. */
const THIEF_BADGE_LIFT_PX = 96;
const BLOCKER_BADGE_GAP_PX = 36;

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
      onSoaked: (visitor, at) => _d.menace.soaked(visitor, at, visitor.occupied),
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

  /** The blockers and thieves doing harm now, for the menace treatment. */
  get menaceSources(): readonly MenaceSource[] {
    const out: MenaceSource[] = [];
    for (const v of this._director.live) {
      if (!v.isActive || v.occupied.length === 0) continue;
      const landing = v.landing ?? { x: v.x, y: v.y };
      if (v instanceof ThiefVisitor) {
        out.push({ ref: v, kind: 'thief', x: v.x, y: v.y, lift: THIEF_BADGE_LIFT_PX, landing });
      } else if (v instanceof BlockerVisitor) {
        const lift = v.parkRadius + BLOCKER_BADGE_GAP_PX;
        out.push({ ref: v, kind: 'blocker', x: v.x, y: v.y, lift, landing });
      }
    }
    return out;
  }

  /** Water against the visitors; true when one took the particle. */
  tryBlock(particle: WaterParticle): boolean {
    return this._director.tryBlock(particle);
  }

  /** One frame. `allowed` is true while a visitor may start (an act in play, not nearly won). */
  update(time: number, deltaMs: number, allowed: boolean): void {
    this._director.update(time, deltaMs, allowed && !this._nearlyWon(), Infinity);
  }

  /** Sends a visitor of `kind` from the place's cast now (the Concert's schedule); true when one arrived. */
  summonKind(kind: VisitorKind, random: () => number = Math.random): boolean {
    const cast = castFor(this._d.world.id).filter((id) => VISITOR_DEFS[id].kind === kind);
    const id = cast[Math.min(cast.length - 1, Math.floor(random() * cast.length))];
    return id !== undefined && this._director.summon(id);
  }

  /** True while a visitor of `kind` is on stage. */
  hasLive(kind: VisitorKind): boolean {
    return this._director.live.some((v) => VISITOR_DEFS[v.def.id].kind === kind && !v.done);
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
