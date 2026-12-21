/**
 * twists/: one new idea a place (lane 12). Creatures (verse two on), the small Dry-ling that sits on
 * the first faded musician and comes back to dry a returned one (from the Kitchen), and Sir Blowdry
 * on the cage (from the Workshop). Every arrival after the first frame is a beat queued on the
 * script after the player's own step (a verse opening, a return): no timer of its own (law 3).
 * Water is offered to twists first, so a Dry-ling or the boss stands in front of what it guards.
 */

import { SPRITE_KEYS } from '../../../assets/keys';
import { fetchVisitorArt } from '../../../entities/visitor/visitorArtLoader';
import type {
  AttentionKind,
  Landing,
  Point,
  RestoreContext,
  TwistKind,
  TwistsPort,
} from '../restore.types';
import { CREATURE_DELAY_MS, TWIST_SHOWN_AT_OPEN } from '../restore.data';
import { BossGuard } from './BossGuard';
import { Creature } from './Creature';
import { DryVisit } from './DryVisit';
import type { TwistHost } from './twistHost';
import {
  arrivalOk,
  creatureFor,
  twistPlan,
  visitDelayMs,
  visitTarget,
  type TwistPlan,
} from './twistPlan';
import { view } from '../../../utils/view';
import { CREATURE, TWIST_BEAT_MS } from './twists.data';

/** One calm slot per kind of twist on stage. */
const ATTENTION: AttentionKind = 'twist';
/** How soon a deferred creature or visit asks again when another twist is out, ms. */
const RETRY_MS = 1500;

export class Twists implements TwistsPort, TwistHost {
  private readonly _plan: TwistPlan;
  private readonly _dry: DryVisit;
  private readonly _boss: BossGuard | null;
  private readonly _creatures: Creature[] = [];
  private readonly _visited = new Set<number>();
  private _held = 0;
  private _openedAt = 0;
  private _lastBackSeat = -1;
  private _sitting = false;
  private _closed = false;

  private readonly _onFade = (e: { seats: readonly number[] }): void => this._openingDry(e.seats);
  private readonly _onBack = (e: { member: { seat: number } }): void => this._back(e.member.seat);
  private readonly _onStage = (e: { stage: 1 | 2 | 3 }): void => this._stage(e.stage);
  private readonly _onCage = (): void => this._cageOpened();

  constructor(private readonly _ctx: RestoreContext) {
    this._plan = twistPlan(_ctx.run.placeIndex);
    this._dry = new DryVisit(_ctx, this);
    this._boss = this._plan.boss ? new BossGuard(_ctx, this, this._plan.bossSoakSeconds) : null;
  }

  get active(): number {
    return (
      (this._dry.live ? 1 : 0) +
      (this._boss?.live ? 1 : 0) +
      this._creatures.filter((c) => !c.coloured).length
    );
  }

  start(): void {
    const { bus, scene, world, run, ports } = this._ctx;
    this._openedAt = scene.time.now;
    fetchVisitorArt(scene, world.id);
    bus.on('fadeIn', this._onFade).on('back', this._onBack);
    bus.on('stageDone', this._onStage).on('cageOpen', this._onCage);
    // Already under way (a place resumed): the idea that belongs to its state is there at once.
    if (TWIST_SHOWN_AT_OPEN && run.leader === 'caged') this._boss?.doze();
    if (run.leader === 'open' || run.leader === 'soaking') this._boss?.wake();
    const first = ports.cast.members.find((m) => m.state === 'faded');
    if (first && ports.cast.backCount() === 0) this._openingDry([first.seat]);
  }

  update(_time: number, delta: number): void {
    this._dry.update(delta);
    this._boss?.update(delta);
  }

  destroy(): void {
    this._closed = true;
    const { bus } = this._ctx;
    bus.off('fadeIn', this._onFade).off('back', this._onBack);
    bus.off('stageDone', this._onStage).off('cageOpen', this._onCage);
    this._dry.destroy();
    this._boss?.destroy();
    for (const c of this._creatures) c.destroy();
    this._creatures.length = 0;
  }

  takeWater(landing: Landing, soakSeconds: number): boolean {
    if (this._boss?.takeWater(landing, soakSeconds)) return true;
    if (this._dry.takeWater(landing, soakSeconds)) return true;
    for (const c of this._creatures) {
      if (!c.takes(landing)) continue;
      c.soak(soakSeconds);
      return true;
    }
    return false;
  }

  began(kind: TwistKind): void {
    this._ctx.bus.emit('twist', { kind, phase: 'start' });
    if (this._ctx.ports.calm.request(ATTENTION)) this._held++;
  }

  ended(kind: TwistKind): void {
    this._ctx.bus.emit('twist', { kind, phase: 'complete' });
    if (this._held > 0) {
      this._held--;
      this._ctx.ports.calm.release(ATTENTION);
    }
  }

  /** The place's first musician fades in: the Dry-ling is already sitting on it. */
  private _openingDry(seats: readonly number[]): void {
    const { cast } = this._ctx.ports;
    if (!this._plan.openingDry || this._sitting || this._closed || cast.backCount() > 0) return;
    const first = seats.map((s) => cast.members[s]).find((m) => m !== undefined);
    if (first && this._dry.sit(first, 'opening')) this._sitting = true;
  }

  private _back(seat: number): void {
    this._lastBackSeat = seat;
    const verse = this._ctx.run.stage;
    if (!this._plan.dryVisitVerses.includes(verse) || this._visited.has(verse)) return;
    this._visited.add(verse);
    const afterMs = visitDelayMs(this._ctx.scene.time.now - this._openedAt);
    this._queue(afterMs, () => this._visit());
  }

  private _stage(stage: 1 | 2 | 3): void {
    const verse = stage + 1;
    const n = this._plan.creatureVerses.indexOf(verse);
    if (n < 0) return;
    const id = creatureFor(this._ctx.world.id, n);
    if (id === null) return;
    this._queue(CREATURE_DELAY_MS, () => this._creature(n));
  }

  private _cageOpened(): void {
    this._dry.dismiss();
    this._boss?.wake();
  }

  /** Queues a twist beat `afterMs` after now on the script's queue; it runs `arrive` when the stage is free. */
  private _queue(afterMs: number, arrive: () => boolean): void {
    const { script } = this._ctx.ports;
    script.queue({
      kind: 'twist',
      ms: TWIST_BEAT_MS,
      afterMs,
      closes: false,
      run: () => {
        if (this._closed || this._ctx.run.leaving) return;
        if (!arrive()) this._queue(RETRY_MS, arrive);
      },
    });
  }

  private _live(): { dry: boolean; boss: boolean } {
    return { dry: this._dry.live, boss: this._boss?.guarding ?? false };
  }

  /** A Dry-ling comes back to a musician who is back; false when something else is out (asks again later). */
  private _visit(): boolean {
    if (this._ctx.run.leader !== 'caged') return true;
    if (!arrivalOk(this._live())) return false;
    const target = visitTarget(this._ctx.ports.cast.members, this._lastBackSeat);
    if (!target) return true;
    this._dry.sit(target, 'visit');
    return true;
  }

  private _creature(n: number): boolean {
    if (!arrivalOk(this._live())) return false;
    const id = creatureFor(this._ctx.world.id, n);
    const { scene, ports } = this._ctx;
    if (id === null || !scene.textures.exists(SPRITE_KEYS.visitor(id))) return true;
    const cage = ports.leader.cageBox();
    const edge = { right: view.right, footY: cage.y + cage.height };
    this._creatures.push(new Creature(scene, id, n, edge, (at) => this._coloured(at)));
    this._ctx.bus.emit('twist', { kind: 'creature', phase: 'start' });
    return true;
  }

  private _coloured(at: Point): void {
    this._ctx.ports.wash.bloom(at.x, at.y, CREATURE.bloomRadius, CREATURE.bloomMs);
    this._ctx.bus.emit('twist', { kind: 'creature', phase: 'complete' });
  }
}
