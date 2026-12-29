/**
 * Depth firing in play: what the shot planner, the bolt, its picture and its shadow ask while the arm
 * is on in the Garden. Everything here answers "as before" while `depthFire.live` is null, so the
 * hooks in the full files are single calls. The bolt still flies its straight line and does all the
 * hitting; this gives it a time, an arc to be drawn along, a size and a place on the lawn.
 */

import type { FireHost, Bolt, Hittable } from '../controls/fire.types';
import type { LaunchPlan } from '../launchers/planLaunch';
import { landingOf } from '../depthcue/landingOf';
import { landLift, landPoints, mayCarry, oneDepth, staysUp } from '../onebomb/oneAir';
import type { LauncherSpec } from '../launchers/launcher.types';
import { BOLT_OVERSHOOT, BOLT_RADIUS, BOLT_SPEED } from '../carnival.data';
import { boltSkips } from '../controls/boltFilter';
import { aimedDistance } from '../launchers/flight/flightTimeRules';
import {
  ARC_PIECES,
  FIRST_SHOTS,
  LAWN_SHADOW,
  PLAIN_ENGINES,
  ZINGER_CARRY,
  type ArcBand,
} from './depthfire.data';
import { skyRange } from '../aimread/aimReadRules';
import { calmNow, pick } from '../calm/calmRules';
import { CALM_FLIGHT } from '../calm/calm.data';
import { chaseFor, chaseStep, stays, type Chase, type Foresee } from './calmFlight';
import {
  arcPoints,
  backReach,
  bandFor,
  depthAt,
  depthFor,
  depthOfWay,
  firstMeet,
  flightSeconds,
  keepLift,
  lawnY,
  liftAt,
  scaleAt,
  slopeAt,
  splashMul,
  unit,
  type DepthSpan,
  type Lawn,
  type Pt,
} from './depthFireRules';
/** One bomb's flight. */
export interface DepthFlight {
  readonly band: ArcBand;
  readonly from: Pt;
  /** The whole way aimed, and the way to the first thing on it (where its arc comes down). */
  readonly way: number;
  meet: number;
  /** How deep its arc comes down, and how deep it was aimed. */
  readonly uMeet: number;
  readonly u: number;
  /** A zinger that may carry on past its first hit, and whether it has. */
  readonly carries: boolean;
  carried: boolean;
  hopped: boolean;
  landed: boolean;
  /** Its hit has been counted (the playtest line). */
  counted: boolean;
  /** 0 to 1, or null for a tap or click. */
  readonly power: number | null;
  /** What it follows, in the calm Garden. */
  readonly chase?: Chase;
}

/** Where the next throw would land, for the ring on the lawn. */
export interface Landing {
  readonly x: number;
  readonly y: number;
  readonly u: number;
  readonly locked: boolean;
  readonly splash: number;
}

export interface DepthPlace {
  /** These two follow whichever Garden is seen (painted, or the 3D stage). */
  span: DepthSpan;
  lawn: Lawn;
  /** The highest the bomb is drawn. */
  readonly topY: number;
  readonly boss: () => boolean;
  /** Where a thing will be (the calm Garden's long flights look ahead). */
  readonly foresee?: Foresee;
}

export class DepthFire {
  readonly flights = new Map<Bolt, DepthFlight>();
  /** Set by a plan this frame, read and cleared by the ring. */
  landing: Landing | null = null;
  onThrow: ((f: DepthFlight) => void) | null = null;
  onLand: ((b: Bolt, f: DepthFlight, u: number) => void) | null = null;
  _power = 0; // last plan's pull power (the depth line reads it)
  private _tap = true;
  private _shots = 0;
  constructor(readonly place: DepthPlace) {}

  /** A plan starts: its pull (a click lands where it points) decides the arc, and with it the lead. */
  planning(power: number, tap: boolean, shots: number): void {
    this._power = power;
    this._tap = tap;
    this._shots = shots;
  }

  /** How far a pull of `power` throws along `angle`: from `least` to the back line (`sky`: how far off the creature it is turned to is). */
  range(origin: Pt, angle: number, power: number, least: number, sky?: number): number {
    const far = backReach(origin, angle, this.place.span);
    const near = Math.min(least, far);
    const u = depthFor(power);
    // A creature flying above the fence, on the line of a strong pull, is reached.
    if (sky !== undefined && sky > far) return skyRange(near, far, sky, u);
    return near + (far - near) * u;
  }

  /** The flight time to a landing `dist` px away, for the lead: the same rule the bolt flies by. */
  lead(origin: Pt, l: LauncherSpec): ((dist: number) => number) | null {
    if (!PLAIN_ENGINES.includes(l.id)) return null;
    const band = bandFor(this._power, this._tap, l.id);
    return (dist) => this._seconds(band, dist, origin.y, this._shots);
  }

  private _seconds(band: ArcBand, dist: number, originY: number, shots: number): number {
    const u = depthOfWay(dist, originY, this.place.span);
    return flightSeconds(band, u, shots < FIRST_SHOTS, this.place.boss());
  }

  /** The finished plan with its line bent into the arc the bomb will fly, and its landing noted for the ring. */
  bend(lp: LaunchPlan, origin: Pt, l: LauncherSpec): LaunchPlan {
    if (lp.plan.cageOnly) return lp;
    const u = depthAt(lp.end.y, this.place.span);
    this.landing = landingOf(lp, u);
    if (!PLAIN_ENGINES.includes(l.id) || lp.points.length !== 2) return lp;
    const band = bandFor(this._power, this._tap, l.id);
    const arc = arcPoints(origin, lp.end, band, ARC_PIECES, this.place.topY);
    return { ...lp, points: landPoints(arc, lp.locks.length > 0, this.place) };
  }

  /** Bolt `b` has just been set off (`shots` thrown before it): its band, its time and its arc. */
  launch(b: Bolt, l: LauncherSpec, shots: number, things: readonly Hittable[]): void {
    this.flights.delete(b);
    b.high = false;
    if (!PLAIN_ENGINES.includes(l.id) || b.cageOnly) return;
    const tap = !b.shot || b.shot.kind === 'lob';
    const power = b.shot?.power ?? 0;
    const band = bandFor(power, tap, l.id);
    const from = { x: b.x, y: b.y };
    const way = aimedDistance(b.left, !!b.exact, BOLT_OVERSHOOT);
    const secs = this._seconds(band, way, from.y, shots);
    b.speed = way / secs / BOLT_SPEED;
    const on = things.filter((h) => !boltSkips(b, h));
    const calm = calmNow();
    const meet = calm ? way : firstMeet(from, b.angle, way, on, BOLT_RADIUS * b.size);
    const spot = { x: from.x + Math.cos(b.angle) * way, y: from.y + Math.sin(b.angle) * way };
    const id = calm ? chaseFor(spot, secs, on, this.place.foresee ?? stays) : null;
    const at = (d: number): number => depthAt(from.y + Math.sin(b.angle) * d, this.place.span);
    const f: DepthFlight = {
      band,
      from,
      way,
      meet,
      uMeet: at(meet),
      u: at(way),
      carries: band === 'zinger' && !b.fixed && b.ricochets === 0 && mayCarry(l.id),
      carried: false,
      hopped: false,
      landed: false,
      counted: false,
      power: tap ? null : power,
      ...(calm && { chase: { id, flown: 0, first: way, speed: b.speed } }),
    };
    if (f.carries) b.pierce = Math.max(b.pierce, 1);
    b.splash = (b.splash ?? 0) * splashMul(band, f.u);
    this.flights.set(b, f);
    this.onThrow?.(f);
  }

  /** One frame of a calm flight: true while it steers itself. */
  steer(b: Bolt, things: readonly Hittable[], dt: number): boolean {
    const f = this.flights.get(b);
    if (!f?.chase || f.hopped || b.hits.size > 0) return (b.high = false);
    chaseStep(b, f, f.chase, things, dt, this.place.foresee ?? stays);
    return true;
  }

  /** After the bolts have moved: a zinger that has hit something carries on a little deeper. */
  afterMove(): void {
    for (const [b, f] of this.flights) {
      if (!b.alive && !f.landed) {
        f.landed = true;
        this.onLand?.(b, f, depthAt(b.y, this.place.span));
      }
      if (!b.alive || !f.carries || f.carried || b.hits.size === 0) continue;
      f.carried = true;
      const up = -Math.sin(b.angle);
      const { nearY, backY } = this.place.span;
      const room = up > 0 ? (b.y - backY) / up : Infinity;
      b.left = Math.max(b.left, Math.min(room, ZINGER_CARRY * (nearY - backY)));
    }
  }

  /** How far along its arc the bomb is (1 once it is down). */
  private _p(b: Bolt, f: DepthFlight): number {
    if (f.carried || f.hopped) return 1;
    return unit(Math.hypot(b.x - f.from.x, b.y - f.from.y) / Math.max(1, f.meet));
  }

  private _u(b: Bolt, f: DepthFlight, p: number): number {
    const s = this.place.span;
    return oneDepth(f, p, s) ?? (p >= 1 ? depthAt(b.y, s) : f.uMeet * p);
  }

  lift(b: Bolt): number | null {
    const f = this.flights.get(b);
    if (!f || f.hopped) return null;
    const p = this._p(b, f);
    return landLift(b, f, p, keepLift(liftAt(f.band, p, f.meet), b.y, this.place.topY), this.place);
  }

  slope(b: Bolt): number | null {
    const f = this.flights.get(b);
    return !f || f.hopped ? null : slopeAt(f.band, this._p(b, f));
  }

  scale(b: Bolt): number {
    const f = this.flights.get(b);
    return f ? scaleAt(this._u(b, f, this._p(b, f))) * pick(1, CALM_FLIGHT.drawn) : 1;
  }

  /** How long its trail is drawn, px (`own`: by its speed alone). */
  trail(b: Bolt, own: number): number {
    const c = this.flights.get(b)?.chase;
    if (!c) return own;
    const full = Math.max(CALM_FLIGHT.trailMinPx, c.speed * BOLT_SPEED * CALM_FLIGHT.trailS);
    return Math.max(own, Math.min(full, c.flown));
  }

  /** The bomb's shadow on the lawn: where, how wide (half, px) and how dark. */
  shadow(b: Bolt, r: number): { x: number; y: number; radius: number; alpha: number } | null {
    const f = this.flights.get(b);
    if (!f) return null;
    const p = this._p(b, f);
    const u = this._u(b, f, p);
    const s = LAWN_SHADOW;
    const radii = s.high.radii + (s.down.radii - s.high.radii) * p;
    return {
      x: b.x,
      y: lawnY(u, this.place.lawn),
      radius: r * radii * scaleAt(u),
      alpha: s.high.alpha + (s.down.alpha - s.high.alpha) * p,
    };
  }

  /** The bolt's way has just grown: true for a zinger carrying on (no bounce), false for a hop. */
  carriesOn(b: Bolt): boolean {
    const f = this.flights.get(b);
    if (!f) return false;
    if (f.carried || staysUp(f.chase)) return true;
    f.hopped = true;
    return false;
  }

  splash(b: Bolt): number {
    const f = this.flights.get(b);
    return f ? splashMul(f.band, depthAt(b.y, this.place.span)) : 1;
  }
}

/** The one in play (null: the arm is off, or this is not the Garden). */
export const depthFire: { live: DepthFire | null } = { live: null };

/** The planner's range hook: `was` px with the arm off. `dist` is a click's own landing, `sky` how far off the creature it aims at is. */
export function depthRange(
  host: Pick<FireHost, 'muzzle'>,
  angle: number,
  power: number,
  least: number,
  was: number,
  dist?: number,
  sky?: number,
): number {
  const d = depthFire.live;
  if (!d) return dist ?? was;
  const m = host.muzzle();
  if (dist !== undefined)
    return Math.min(dist, Math.max(sky ?? 0, backReach(m, angle, d.place.span)));
  return d.range(m, angle, power, least, sky);
}

/** The lead's clock: `was` with the arm off or for a launcher with its own flight. */
export function depthLead(
  l: LauncherSpec | undefined,
  origin: Pt,
  was: ((dist: number) => number) | undefined,
): ((dist: number) => number) | undefined {
  return (l && depthFire.live?.lead(origin, l)) ?? was;
}
