/**
 * cast/: the place's musicians at fixed seats (lane 3). Each is hidden, faded, soaking or back.
 * Soak rises only from water landing within `SOAK_REACH` of a seat and never falls, except under a
 * Dry-ling (`drain`). A musician who is back plays at full speed for good: the pop, the bloom and
 * one `back` event. Seats come from one `ShowWall.layOut` and are never laid out again.
 */

import { talentsFor } from '../../../entities/granny/talents';
import { ShowWall } from '../../show/ShowWall';
import { BACK_BLOOM_MS, BACK_BLOOM_RADII, SOAK_REACH } from '../restore.data';
import type { CastMember, CastPort, Landing, Point, RestoreContext } from '../restore.types';
import { BACK_TOUCH_PULSE, SIZE_SCALE } from './cast.data';
import { castSizeFor, castWorld, liftSeats, minSeatDiameter } from './castLayout';
import { feedAfter, feedTarget, pickCandidate, reachFor, soakAfter } from './castRules';
import { FeedSparks } from './FeedSparks';
import { Musician } from './Musician';

export class Cast implements CastPort {
  private readonly _wall: ShowWall;
  private readonly _musicians: Musician[] = [];
  private readonly _members: CastMember[] = [];
  private readonly _sparks: FeedSparks;

  constructor(private readonly _ctx: RestoreContext) {
    const { scene, world, run, grannyId } = _ctx;
    this._sparks = new FeedSparks(scene);
    this._wall = new ShowWall(scene, castWorld(world), talentsFor(grannyId));
    this._wall.ownMotion = true;
    this._wall.layOut(run.musicians);
    const spinners = this._wall.spinners;
    const plain = spinners.map((s, seat) => ({
      x: s.x,
      y: s.y,
      r: s.def.r * SIZE_SCALE[castSizeFor(seat)],
    }));
    const lifted = liftSeats(plain, minSeatDiameter());
    spinners.forEach((spinner, seat) => {
      const size = castSizeFor(seat);
      const r = lifted[seat]?.r ?? plain[seat]?.r ?? spinner.def.r;
      spinner.sizeScale = r / spinner.def.r;
      const member: CastMember = {
        seat,
        size,
        x: spinner.x,
        y: spinner.y,
        r,
        state: 'hidden',
        soak: 0,
      };
      this._members.push(member);
      this._musicians.push(new Musician(scene, member, spinner));
    });
  }

  get members(): readonly CastMember[] {
    return this._members;
  }

  start(): void {
    // Nothing waits on another port.
  }

  update(time: number, delta: number): void {
    for (const m of this._musicians) if (m.member.state !== 'hidden') m.update(time, delta);
  }

  destroy(): void {
    for (const m of this._musicians) {
      this._ctx.scene.tweens.killTweensOf(m);
      m.destroy();
    }
    this._sparks.destroy();
    this._musicians.length = 0;
    this._members.length = 0;
  }

  show(seats: readonly number[], fadeMs: number): void {
    const shown: number[] = [];
    for (const seat of seats) {
      const m = this._musicians[seat];
      if (!m || m.member.state !== 'hidden') continue;
      m.member.state = 'faded';
      shown.push(seat);
      if (fadeMs > 0) {
        this._ctx.scene.tweens.add({ targets: m, appear: 1, duration: fadeMs });
      } else {
        m.appear = 1;
      }
      m.refresh();
    }
    if (shown.length > 0) this._ctx.bus.emit('fadeIn', { seats: shown });
  }

  takeWater(landing: Landing, soakSeconds: number): boolean {
    const hit = this.memberAt(landing.x, landing.y);
    if (hit) {
      this._soak(hit, soakSeconds);
      return true;
    }
    const back = this._backCandidates();
    const touched = back[pickCandidate(back, landing.x, landing.y, SOAK_REACH)];
    if (!touched) return false;
    this._musicians[touched.seat]?.spinner.pulse(BACK_TOUCH_PULSE);
    return true;
  }

  soakSeat(seat: number, seconds: number): void {
    const m = this._members[seat];
    if (m) this._soak(m, seconds);
  }

  bringBack(seat: number): void {
    const m = this._members[seat];
    if (!m) return;
    if (m.state === 'hidden') this.show([seat], 0);
    this._soak(m, Number.POSITIVE_INFINITY);
  }

  drain(seat: number, amount: number, floor: number): void {
    const m = this._members[seat];
    if (m && m.state === 'back') m.soak = Math.max(Math.min(floor, m.soak), m.soak - amount);
  }

  backCount(): number {
    return this._members.filter((m) => m.state === 'back').length;
  }

  memberAt(x: number, y: number): CastMember | null {
    const open = this._members.filter((m) => this._canSoak(m));
    return open[pickCandidate(open, x, y, reachFor(this.backCount()))] ?? null;
  }

  feed(freshCells: number, from: Point): void {
    const seat = feedTarget(this._members, from.x, from.y);
    const member = seat === null ? undefined : this._members[seat];
    if (!member) return;
    const { soak, gained } = feedAfter(member.soak, freshCells);
    if (gained <= 0) return;
    this._raise(member, soak, gained, false);
    this._sparks.spark(from, member, this._ctx.scene.time.now);
  }

  call(seat: number): void {
    const m = this._musicians[seat];
    if (!m || m.member.state === 'hidden' || m.member.state === 'back') return;
    m.call();
    this._sparks.ripple(m.member.x, m.member.y, m.member.r);
  }

  restoreBack(count: number): void {
    const n = Math.min(Math.max(0, Math.floor(count)), this._members.length);
    for (let seat = 0; seat < n; seat++) {
      const m = this._musicians[seat];
      if (!m || m.member.state === 'back') continue;
      m.member.state = 'back';
      m.member.soak = 1;
      m.appear = 1;
      m.refresh();
    }
  }

  private _backCandidates(): CastMember[] {
    return this._members.filter((m) => m.state === 'back');
  }

  private _canSoak(m: CastMember): boolean {
    return m.state === 'faded' || m.state === 'soaking' || (m.state === 'back' && m.soak < 1);
  }

  private _soak(member: CastMember, seconds: number): void {
    if (!this._canSoak(member)) return;
    const { soak, gained } = soakAfter(member.soak, seconds, member.size, this._ctx.run.placeIndex);
    this._raise(member, soak, gained, true);
  }

  /**
   * `member`'s soak rises to `soak` (`gained` more): the clock, the event and, at 1, the return.
   * Only water on the musician (`direct`) resets the guide's stillness clock: colour that feeds it
   * from elsewhere is a reward, not progress, so the glove still comes to lead the player over.
   */
  private _raise(member: CastMember, soak: number, gained: number, direct: boolean): void {
    if (gained <= 0) return;
    member.soak = soak;
    const { scene, run, bus } = this._ctx;
    if (direct) run.lastSoakAt = scene.time.now;
    const wasBack = member.state === 'back';
    if (!wasBack) member.state = 'soaking';
    bus.emit('soak', { member, gained });
    if (wasBack || soak < 1) return;
    member.state = 'back';
    this._musicians[member.seat]?.markBack(scene.time.now);
    this._ctx.ports.wash.bloom(member.x, member.y, member.r * BACK_BLOOM_RADII, BACK_BLOOM_MS);
    bus.emit('back', { member });
  }
}
