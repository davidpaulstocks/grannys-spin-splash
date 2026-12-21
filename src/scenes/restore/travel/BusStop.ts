/**
 * travel/ (lane 10): the bus. When verse three's first musician is back it drives in along the
 * ground line (behind the rig, in front of the wall) and parks at the right, the next place's
 * caged, sad bandleader at its window; it is not a button yet. After the chorus `board` makes the
 * door glow and the freed bandleader runs aboard; a splash on the bus, or `leave` (the script's
 * `BUS_WAIT_MS`), drives it off, a paper-coloured wipe follows and the next place starts through
 * `ctx.goTo`. State lives in `run.bus`; motion is tweens, never timers.
 */

import type Phaser from 'phaser';

import { bandleaderFor } from '../../../entities/bandleader/bandleader.data';
import { loadPictures } from '../../../utils/onDemandArt';
import { view } from '../../../utils/view';
import { BUS_ARRIVE_MS, BUS_LEAVE_MS } from '../restore.data';
import type { BusState, Landing, RestoreContext, TravelPort } from '../restore.types';
import { nextRestorePlace } from '../restoreState';
import { BusView } from './BusView';
import { Handover } from './handover';
import { BUS_BODY } from './travel.data';
import { busLayout, busXAt, hopOffset, type BusLayout, type DrivePhase } from './travelTimeline';

/** Rects are hit-tested by a point. */
function within(
  r: { x: number; y: number; width: number; height: number },
  p: { x: number; y: number },
): boolean {
  return p.x >= r.x && p.x <= r.x + r.width && p.y >= r.y && p.y <= r.y + r.height;
}

export class BusStop implements TravelPort {
  private readonly _next: string | null;
  private readonly _handover: Handover;
  private _layout: BusLayout | null = null;
  private _view: BusView | null = null;
  private _drive: Phaser.Tweens.Tween | null = null;
  private _gone = false;
  private _asked = false;

  constructor(private readonly _ctx: RestoreContext) {
    this._next = nextRestorePlace(_ctx.run.placeId);
    this._handover = new Handover(_ctx);
  }

  get state(): BusState {
    return this._ctx.run.bus;
  }

  start(): void {
    const { ports, bus, run, scene } = this._ctx;
    this._layout = busLayout({
      left: view.left,
      right: view.right,
      portrait: view.portrait,
      cage: ports.leader.cageBox(),
      seats: ports.cast.members.map((m) => ({ x: m.x, y: m.y, r: m.r })),
    });
    const next = this._next === null ? undefined : bandleaderFor(this._next);
    const wanted: { key: string; path: string }[] = [{ key: BUS_BODY.key, path: BUS_BODY.path }];
    if (next) wanted.push({ key: next.sadKey, path: next.sadPath });
    loadPictures(scene, wanted, () => this._view?.dress());
    bus.on('padlock', this._onPadlock);
    if (run.padlocks >= 1) this._prefetch();
  }

  update(_time: number, delta: number): void {
    this._view?.update(delta);
    this._handover.update(delta);
  }

  destroy(): void {
    this._gone = true;
    this._ctx.bus.off('padlock', this._onPadlock);
    this._drive?.stop();
    this._releaseAttention();
    this._view?.destroy();
    this._view = null;
    this._handover.destroy();
  }

  arrive(): void {
    const { run, bus, ports } = this._ctx;
    if (run.bus !== 'away' || run.leaving || !this._layout) return;
    run.bus = 'arriving';
    const view = this._ensureView();
    this._asked = ports.calm.request('bus');
    this._driveAlong('arriving', BUS_ARRIVE_MS, () => {
      this._releaseAttention();
      if (this._gone || run.bus !== 'arriving') return;
      run.bus = 'parked';
      view.rattle();
      bus.emit('busArrived');
    });
  }

  board(): void {
    const { run, bus, ports } = this._ctx;
    if (run.bus === 'boarding' || run.bus === 'leaving' || run.bus === 'gone' || run.leaving)
      return;
    if (run.bus === 'away') this.arrive();
    if (run.bus === 'arriving') this._snapParked();
    const view = this._ensureView();
    run.bus = 'boarding';
    view.setGlow(true);
    bus.emit('busBoarding');
    ports.leader.board(view.doorFoot(), () => view.popRider());
  }

  leave(): void {
    const { run, bus } = this._ctx;
    if (run.bus === 'leaving' || run.bus === 'gone') return;
    if (run.bus === 'away' || run.bus === 'arriving') {
      this.arrive();
      this._snapParked();
    }
    const view = this._ensureView();
    run.bus = 'leaving';
    view.setGlow(false);
    bus.emit('busLeaving', { nextPlaceId: this._next });
    this._driveAlong('leaving', BUS_LEAVE_MS, () => {
      if (this._gone) return;
      run.bus = 'gone';
      if (this._next !== null) this._handover.begin(this._next);
    });
  }

  takeWater(landing: Landing): boolean {
    const view = this._view;
    const { run } = this._ctx;
    if (!view || run.leaving || !landing.splash || !within(view.hitBox(), landing)) return false;
    if (run.bus === 'boarding') {
      this.leave();
      return true;
    }
    if (run.bus === 'parked') view.rattle();
    return false;
  }

  private readonly _onPadlock = ({ index }: { readonly index: number }): void => {
    if (index === 0) this._prefetch();
  };

  private _prefetch(): void {
    if (this._next !== null) this._handover.prefetch(this._next);
  }

  private _ensureView(): BusView {
    if (this._view) return this._view;
    const view = new BusView(
      this._ctx.scene,
      this._layout as BusLayout,
      this._next,
      this._ctx.run.placeId,
    );
    this._view = view;
    return view;
  }

  private _releaseAttention(): void {
    if (this._asked) this._ctx.ports.calm.release('bus');
    this._asked = false;
  }

  /** Finishes a drive in at once (the bus is parked now). */
  private _snapParked(): void {
    const { run, bus } = this._ctx;
    this._drive?.stop();
    this._drive = null;
    this._releaseAttention();
    const layout = this._layout;
    if (!layout) return;
    this._ensureView().place(busXAt(layout, 'parked', 1), 0);
    if (run.bus === 'arriving') {
      run.bus = 'parked';
      bus.emit('busArrived');
    }
  }

  /** Drives the bus along `phase` over `ms` with a tween. */
  private _driveAlong(phase: DrivePhase, ms: number, done: () => void): void {
    const layout = this._layout;
    const view = this._ensureView();
    if (!layout) return;
    view.place(busXAt(layout, phase, 0), 0);
    this._drive = this._ctx.scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: ms,
      onUpdate: (tween) => {
        const p = tween.getValue() ?? 0;
        view.place(busXAt(layout, phase, p), hopOffset(phase, p));
      },
      onComplete: () => {
        view.place(busXAt(layout, phase, 1), 0);
        done();
      },
    });
  }
}
