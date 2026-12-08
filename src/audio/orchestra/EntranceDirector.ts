/**
 * Makes a musician's entrance audible over a busy band: the rest of the band
 * dips, the newcomer plays its call louder and sits higher for two bars.
 * `entrance.ts` decides (busyness, the one-at-a-time queue); this turns the
 * decisions into sound on the conductor and the graph, and keeps the
 * entrances as they were scheduled for the picture to poll.
 */

import type { Conductor } from './Conductor';
import { seatChannel, sprayChannel } from './conductorTuning';
import {
  ENTRANCE_DUCK_ATTACK_SECONDS,
  ENTRANCE_HOLD_BEATS,
  ENTRANCE_LIFT,
  ENTRANCE_LIFT_BARS,
  ENTRANCE_RELEASE_BEATS,
} from './entrance.data';
import {
  callGainMultiplier,
  EntrancePlanner,
  entranceDuckLevel,
  exemptChannels,
  type EntranceEvent,
  type EntranceKind,
} from './entrance';
import type { OrchestraGraph } from './OrchestraGraph';

/** What an entrance is asked for with: where, who, how busy, and the step it falls on. */
export interface EntranceRequest {
  readonly seat: number;
  readonly kind: EntranceKind;
  readonly step: number;
  readonly time: number;
  readonly busy: number;
}

/** A tolerance when asking whether an entrance's time has come. */
const DUE_EPSILON = 1e-4;

export class EntranceDirector {
  private readonly _planner = new EntrancePlanner();
  /** Entrances scheduled and not yet reported to the picture. */
  private _pending: EntranceEvent[] = [];
  private _origin = 0;

  /** Forgets everything: a new round, or the clock's origin has moved (`origin` is where step 0 falls). */
  reset(origin: number, beatSeconds: number): void {
    this._planner.reset();
    this._planner.setGrid(origin, beatSeconds);
    this._origin = origin;
    this._pending = [];
  }

  /** Moves the beat grid to a resumed clock's origin without forgetting what is waiting. */
  setGrid(origin: number, beatSeconds: number): void {
    this._origin = origin;
    this._planner.setGrid(origin, beatSeconds);
  }

  /** A musician comes in (`'in'`) or first reaches full speed (`'full'`): plays now, or waits for its beat. */
  arrive(
    ctx: BaseAudioContext,
    graph: OrchestraGraph,
    conductor: Conductor,
    request: EntranceRequest,
  ): void {
    const event = this._planner.request(request.seat, request.kind, request.time, request.busy);
    if (event) this._play(ctx, graph, conductor, event);
  }

  /** Plays the queued entrances whose beat falls before `until`; call every scheduler tick. */
  release(ctx: BaseAudioContext, graph: OrchestraGraph, conductor: Conductor, until: number): void {
    for (const event of this._planner.release(until)) this._play(ctx, graph, conductor, event);
  }

  /** Splash Frenzy is starting: the entrances still waiting never sound. */
  cancelQueued(): void {
    this._planner.cancelQueued();
  }

  /** Entrances whose sound has begun since the last call, for the picture to time its burst to. */
  poll(now: number): readonly EntranceEvent[] {
    const due = this._pending.filter((event) => event.time <= now + DUE_EPSILON);
    if (due.length > 0) this._pending = this._pending.filter((event) => !due.includes(event));
    return due;
  }

  private _play(
    ctx: BaseAudioContext,
    graph: OrchestraGraph,
    conductor: Conductor,
    event: EntranceEvent,
  ): void {
    const { metre } = conductor;
    const step = Math.max(0, Math.round((event.time - this._origin) / conductor.stepSeconds));
    conductor.entranceCall(ctx, graph, event.seat, step, {
      time: event.time,
      kind: event.kind,
      gainMultiple: callGainMultiplier(event.busy),
    });
    graph.entrance({
      time: event.time,
      level: event.duck ? entranceDuckLevel(event.busy) : 1,
      attackSeconds: ENTRANCE_DUCK_ATTACK_SECONDS,
      holdSeconds: ENTRANCE_HOLD_BEATS * metre.beatSeconds,
      releaseSeconds: ENTRANCE_RELEASE_BEATS * metre.beatSeconds,
      lift: ENTRANCE_LIFT,
      liftSeconds: ENTRANCE_LIFT_BARS * metre.stepsPerBar * conductor.stepSeconds,
      exempt: exemptChannels(seatChannel(event.seat), sprayChannel(event.seat)),
    });
    this._pending.push(event);
  }
}
