/**
 * The Concert wall's fairground motion, run each frame: it draws the plan (motionPlan.ts) again
 * whenever the wall is laid out, moves every mover along its rail, belt or orbit, ducks the pop-ups,
 * tells the water where each mover will be (so a shot leads it) and which are out of reach, pays
 * movers a little more, and draws the rails. A new layout lets the musicians slide to their places
 * first, then eases the movers in. The newest seat and the ghost seat always stand still.
 */

import { setDucked, setLead } from '../../../entities/spinner/spinnerLead';
import type { Spinner } from '../../../entities/spinner/Spinner';
import { wallAreaFor } from '../../../entities/world/wallBuilder';
import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { motionStarted } from '../../../systems/funnel';
import { SLIDE_MS } from '../../show/showRules';
import { ghostSpot } from '../ghostSeatRules';
import { ghostSlotFor } from '../ghostSlot';
import type { ConcertKit } from '../concertKit.types';
import { setFootprint } from './footprint';
import { KindMarks } from './KindMarks';
import { MotionMarks } from './MotionMarks';
import { TossJuice } from './TossJuice';
import { chooseSizes } from './sizeRules';
import { RAMP_IN_MS } from './motion.data';
import type { Body, SeatMotion } from './motion.types';
import { advance, eased, moverWeight, offsetOf, startPhase } from './motionRules';
import { planMotion, singleFor, sweptCircles } from './motionPlan';
import { setDebugHook } from '../../../utils/debugHook';

/** Slack after the slide before the movers start to ease in, ms. */
const SETTLE_MS = 60;

export class ConcertMotion {
  private _version = -1;
  private _plan: readonly (SeatMotion | null)[] = [];
  private _homes: Body[] = [];
  private _phase: number[] = [];
  private _rampFrom = 0;
  private _ramp = 1;
  private _finger = false;
  private _sizes: number[] = [];
  private readonly _marks: MotionMarks;
  private readonly _kindMarks: KindMarks;
  private readonly _toss: TossJuice;
  private readonly _reported = new Set<string>();

  constructor(
    private readonly _kit: ConcertKit,
    private readonly _placeId: string,
    private readonly _totalSeats: number,
  ) {
    this._marks = new MotionMarks(_kit.scene);
    this._kindMarks = new KindMarks(_kit.scene);
    this._toss = new TossJuice(
      _kit,
      _totalSeats,
      () => this._plan,
      () => this._phase,
      () => this._finger,
    );
    // A purchase lays the wall out again: the plan (and the footprint the crate keeps out of) follows at once.
    _kit.wall.onLaidOut = () => this._replan(_kit.scene.time.now);
    this._replan(_kit.scene.time.now);
    const before = _kit.pay.payWeight;
    _kit.pay.payWeight = (s) => before(s) * this._weightOf(s);
    _kit.scene.events.once('shutdown', () => this.destroy());
    if (import.meta.env.DEV) setDebugHook('__concertMotion', this);
  }

  /** Who moves, and how (dev tools and tests). */
  get plan(): readonly (SeatMotion | null)[] {
    return this._plan;
  }

  /** Every seat's size (1 standard), for the dev tools and tests. */
  get sizes(): readonly number[] {
    return this._sizes;
  }

  /** The easing in of the movers, 0 to 1 (dev tools). */
  get ramp(): number {
    return this._ramp;
  }

  /** One frame. */
  update(deltaMs: number): void {
    const wall = this._kit.wall;
    const now = this._kit.scene.time.now;
    this._finger = this._kit.input.isTouchAim();
    if (wall.layouts !== this._version) this._replan(now);
    this._ramp = Math.min(1, Math.max(0, (now - this._rampFrom) / RAMP_IN_MS));
    if (now < this._rampFrom) return;
    const dt = deltaMs / 1000;
    const shifts = new Map<number, number>();
    const leads: ({ from: { x: number; y: number }; to: { x: number; y: number } } | null)[] = [];
    wall.spinners.forEach((spinner, i) => {
      const m = this._plan[i];
      const home = this._homes[i];
      spinner.sizeScale = this._sizes[i] ?? 1;
      if (!m || !home) {
        leads.push(null);
        return;
      }
      const speed = m.kind === 'conveyor' ? this._ramp : 1;
      const phase = advance(m, this._phase[i] ?? 0, dt * speed, this._finger);
      this._phase[i] = phase;
      const o = eased(offsetOf(m, phase, home, this._finger), m.kind, this._ramp);
      spinner.setPosition(home.x + o.dx, home.y + o.dy);
      if (m.kind === 'conveyor' && m.belt) shifts.set(m.belt.left, phase);
      if (m.kind === 'pop' || m.kind === 'conveyor') spinner.setAlpha(o.alpha);
      if (m.kind === 'pop') spinner.popScale = o.scale;
      setDucked(spinner, o.ducked);
      const ahead = this._pointAt(i, this._marks.lookAheadSeconds);
      leads.push(m.kind === 'pop' || this._ramp < 1 ? null : { from: spinner, to: ahead });
    });
    this._marks.update(shifts, leads);
    this._kindMarks.update(wall.spinners);
    this._toss.update(now);
  }

  /** What `spinner` pays against an ordinary musician. */
  private _weightOf(spinner: Spinner): number {
    const i = this._kit.wall.spinners.indexOf(spinner);
    return moverWeight(this._plan[i] ?? null, this._ramp, this._sizes[i] ?? 1);
  }

  /** Where seat `i` will be in `seconds`. */
  private _pointAt(i: number, seconds: number): { x: number; y: number } {
    const m = this._plan[i];
    const home = this._homes[i];
    if (!m || !home) return { x: 0, y: 0 };
    const phase = advance(
      m,
      this._phase[i] ?? 0,
      seconds * (m.kind === 'conveyor' ? this._ramp : 1),
      this._finger,
    );
    const o = eased(offsetOf(m, phase, home, this._finger), m.kind, this._ramp);
    return { x: home.x + o.dx, y: home.y + o.dy };
  }

  /** Dev tools: gives `seat` the motion `kind` now (a rail is found for it); the kind it got, or null when there is no room. */
  force(seat: number, kind: SeatMotion['kind']): string | null {
    const home = this._homes[seat];
    if (!home || kind === 'conveyor') return null;
    const area = wallAreaFor(this._kit.wall.world);
    const others = this._homes
      .map((h, i) => {
        const m = i === seat ? null : this._plan[i];
        return { ...h, rx: m?.rx ?? 0, ry: m?.ry ?? 0 };
      })
      .filter((_, i) => i !== seat);
    const found = singleFor(kind, seat, 1, home, others, area);
    if (!found) return null;
    const plan = [...this._plan];
    plan[seat] = found;
    this._plan = plan;
    this._phase[seat] = startPhase(found, this._finger);
    const spinner = this._kit.wall.spinners[seat];
    if (spinner) setLead(spinner, (seconds) => this._pointAt(seat, seconds));
    this._marks.build(this._plan, this._homes);
    this._kindMarks.build(this._plan, this._homes);
    return found.kind;
  }

  /** The wall was laid out again: plan it, hold the movers while the musicians slide, then ease them in. */
  private _replan(now: number): void {
    const wall = this._kit.wall;
    const first = this._version < 0;
    this._version = wall.layouts;
    const spinners = wall.spinners;
    this._homes = spinners.map((s) => ({ ...wall.homeOf(s), r: s.def.r }));
    const area = wallAreaFor(wall.world);
    const seated = spinners.length;
    const obstacles: Body[] = [];
    if (seated < this._totalSeats) {
      const slot = ghostSlotFor(wall.world.id, seated);
      const g = ghostSpot(area, seated, slot);
      obstacles.push({ x: g.x, y: g.y, r: g.radius });
    }
    const placeIndex = Math.max(
      0,
      MAP_PLACES.findIndex((p) => p.id === this._placeId),
    );
    // Sizes first (a big instrument is as big as its neighbours allow), then the rails round the bodies as they are drawn.
    this._sizes = chooseSizes(placeIndex, this._homes, area, obstacles);
    this._homes = this._homes.map((h, i) => ({ ...h, r: h.r * (this._sizes[i] ?? 1) }));
    spinners.forEach((s, i) => (s.sizeScale = this._sizes[i] ?? 1));
    this._plan = planMotion({
      placeIndex,
      homes: this._homes,
      bounds: area,
      obstacles,
      sizes: this._sizes,
    });
    this._phase = this._plan.map((m) => (m ? startPhase(m, this._finger) : 0));
    this._rampFrom = now + (first ? 0 : SLIDE_MS + SETTLE_MS);
    spinners.forEach((spinner, i) => {
      const m = this._plan[i];
      if (!m) {
        setLead(spinner, null);
        setDucked(spinner, false);
        return;
      }
      setLead(spinner, (seconds) => this._pointAt(i, seconds));
      if (!this._reported.has(m.kind)) {
        this._reported.add(m.kind);
        motionStarted(m.kind);
      }
    });
    this._marks.build(this._plan, this._homes);
    this._kindMarks.build(this._plan, this._homes);
    setFootprint(this._placeId, sweptCircles(this._plan, this._homes));
  }

  /** Puts everything back as it was and forgets the footprint. */
  destroy(): void {
    for (const spinner of this._kit.wall.spinners) {
      setLead(spinner, null);
      setDucked(spinner, false);
    }
    this._kit.wall.onLaidOut = null;
    this._marks.clear();
    this._kindMarks.clear();
    setFootprint(this._placeId, []);
  }
}
