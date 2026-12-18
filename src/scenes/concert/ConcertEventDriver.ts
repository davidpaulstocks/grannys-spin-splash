/**
 * Drives the Concert's visitors and Dry-lings from `concertEvents.ts`: it asks the pure schedule
 * each frame who should come and sends them through the existing `ShowVisitors` and
 * `ShowDrylings` (their own timetables are not used). A thief steals from the bank through the
 * pay clock and gives it back when soaked; menace treatment is `ShowMenace`'s.
 */

import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { PADLOCKS } from './concert.data';
import {
  openingEvents,
  stepEvents,
  type ConcertEventKind,
  type EventInputs,
  type EventState,
} from './concertEvents';
import type { ConcertKit } from './concertKit.types';

export class ConcertEventDriver {
  private _state: EventState;
  private _timeMs = 0;
  private readonly _placeIndex: number;
  /** What has come, in order, for the dev tools and the tests. */
  readonly log: ConcertEventKind[] = [];
  /** While true the schedule waits (the surprise ladder is being climbed): its clock does not run. */
  hold = false;

  constructor(
    private readonly _kit: ConcertKit,
    placeId: string,
  ) {
    this._placeIndex = Math.max(
      0,
      MAP_PLACES.findIndex((p) => p.id === placeId),
    );
    this._state = openingEvents(this._placeIndex);
  }

  /** One frame. `live` is true once the player has begun; `padlocks` is how many are broken. */
  update(delta: number, live: boolean, padlocks: number): void {
    if (!live || this.hold) return;
    this._timeMs += delta;
    const kit = this._kit;
    const inputs: EventInputs = {
      placeIndex: this._placeIndex,
      seated: kit.wall.spinners.length,
      lastPadlockDue: padlocks === PADLOCKS - 1,
      timeMs: this._timeMs,
      menaceOut:
        kit.drylings.out || kit.visitors.hasLive('sitter') || kit.visitors.hasLive('blocker'),
      treatOut: kit.visitors.hasLive('treat'),
    };
    const { event, state } = stepEvents(this._state, inputs);
    this._state = state;
    if (event && this._send(event)) this.log.push(event);
  }

  /** Sends `event` now through the existing parts; true when it arrived. */
  private _send(event: ConcertEventKind): boolean {
    const kit = this._kit;
    if (event === 'treat') return kit.visitors.summonKind('treat');
    if (event === 'thief') return kit.visitors.summonKind('sitter');
    const before = kit.drylings.live.length;
    kit.drylings.summon(event === 'boss' ? 'boss' : 'small');
    return kit.drylings.live.length > before;
  }
}
